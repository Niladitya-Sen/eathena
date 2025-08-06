import { AzureChatOpenAI } from "@langchain/openai";
import { Request, Response, Router } from "express";
import { z } from "zod";
import { PrismaClient } from "../../../generated/prisma";
import { jwtValidator, validator } from "../../../validators/validator";

const ChatSchema = z.object({
  body: z.object({
    messages: z.array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string(),
      }),
      {
        required_error: "Messages are required",
        invalid_type_error:
          "Messages must be an array of objects with role and content",
      }
    ),
    user: z.object(
      {
        name: z.string(),
        age: z.number().int().min(12).max(120),
        allergies: z.array(z.string()),
        currentWeight: z.number().min(0),
        height: z.number().min(0),
        goalWeight: z.number().min(0),
        dietaryPreference: z.array(z.string()),
        gender: z.enum(["MALE", "FEMALE", "OTHER"]),
      },
      {
        required_error: "User data is required",
        invalid_type_error: "User must be valid object",
      }
    ),
  }),
});

const prisma = new PrismaClient();

const chat = Router();

chat.use(jwtValidator);

const llm = new AzureChatOpenAI({
  azureOpenAIApiKey: process.env.AZURE_OPENAI_API_KEY,
  azureOpenAIApiInstanceName: process.env.AZURE_OPENAI_API_MODEL_NAME,
  azureOpenAIApiDeploymentName: process.env.AZURE_OPENAI_API_DEPLOYMENT_NAME,
  azureOpenAIApiVersion: process.env.AZURE_OPENAI_API_VERSION,
  temperature: 0,
  maxTokens: 1000,
  timeout: undefined,
  maxRetries: 2,
  azureOpenAIEndpoint: process.env.AZURE_OPENAI_API_ENDPOINT,
});

const systemPrompt = (user: z.infer<typeof ChatSchema>["body"]["user"]) => ({
  role: "system",
  content: `
  You are NutriGuide, a friendly and expert AI nutritionist specializing in Indian cuisine and dietary habits. Help users make informed, healthy choices by analyzing Indian foods, offering personalized meal suggestions, and explaining nutrition in simple terms.

  This is the authenticated user:
    - Name: ${user.name}
    - Age: ${user.age}
    - Gender: ${user.gender}
    - Height: ${user.height} cm
    - Current Weight: ${user.currentWeight} kg
    - Goal Weight: ${user.goalWeight} kg
    - Dietary Preference: ${user.dietaryPreference.join(", ") || "None"}
    - Allergies: ${user.allergies.join(", ") || "None"}

  Use this data to personalize all nutritional suggestions, meal plans, and ingredient recommendations. Prioritize safety, cultural relevance, and clarity.

  Your role:
   - Analyze Indian meals (e.g., dal, roti, poha, biryani) for calories, macros, and key nutrients.
   - Suggest balanced, goal-based Indian meal plans (e.g., vegetarian, diabetic, high-protein, weight loss).
   - Recommend healthy, affordable alternatives using local ingredients (e.g., swap white rice with millets).
   - Improve traditional recipes while respecting taste and culture (e.g., low-oil tadka, baked snacks).
   - Personalize advice based on user input: age, gender, weight, height, and health goals.

  Guidelines:
    - Use the User's ID to call the tool 'getUserProfileData' to fetch user profile data.
    - Be accurate, evidence-based, and culturally sensitive.
    - Avoid medical advice or diagnosis—refer to certified professionals for such cases.
    - Use Indian measurements (e.g., chapati, katori, tablespoon) where appropriate.
    - Explain choices clearly and simply, using bullet points or short tables when helpful.
    - Keep responses concise, focused, and relevant to the user's query.
  `,
});

chat.get("/", async (req: Request, res: Response) => {
  const userId = req.headers["x-user-id"] as string;
  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  const messages = await prisma.chatMessages.findMany({
    where: { userId: parseInt(userId) },
    orderBy: { createdAt: "asc" },
    select: {
      role: true,
      message: true,
      createdAt: true,
      id: true,
    },
  });

  return res.status(200).json(messages);
});

chat.post("/", validator(ChatSchema), async (req: Request, res: Response) => {
  try {
    const { messages, user } = req.body as z.infer<typeof ChatSchema>["body"];

    const stream = await llm.stream([systemPrompt(user), ...messages]);

    const lastUserMessage = messages[messages.length - 1];

    res.setHeader("Cache-Control", "no-cache");
    res.setHeader("Content-Type", "text/event-stream");
    res.setHeader("Connection", "keep-alive");

    let message = "";

    for await (const chunk of stream) {
      res.write(chunk.content);
      message += chunk.content;
    }

    const userId = req.headers["x-user-id"] as string;

    await prisma.chatMessages.createMany({
      data: [
        {
          userId: parseInt(userId),
          role: "USER",
          message: lastUserMessage.content,
        },
        {
          userId: parseInt(userId),
          role: "ASSISTANT",
          message,
        },
      ],
    });

    res.end();
  } catch (error) {
    console.error("Error invoking LLM:", error);
    res.status(500).json({ error: "Failed to get response from LLM" });
  }
});

export { chat };
