import { AzureChatOpenAI } from "@langchain/openai";
import { v2 as cloudinary } from "cloudinary";
import { Router } from "express";
import { z } from "zod";
import { getFoodDataFromOpenFoodFacts } from "../../../tools/tools";
import { createReactAgent } from "@langchain/langgraph/prebuilt";
import { SystemMessage } from "@langchain/core/messages";

const vision = Router();

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

const ResponseFormatter = z.object({
  name: z.string().describe("Name of the food item"),
  brand: z.string().describe("Brand of the food item"),
  servingSize: z.string().describe("Serving size in grams"),
  calories: z.number().describe("Calories in the food item"),
  protein: z.number().describe("Protein content in grams"),
  carbs: z.number().describe("Carbohydrate content in grams"),
  fat: z.number().describe("Fat content in grams"),
  sodium: z.number().describe("Sodium content in milligrams"),
  sugars: z.number().describe("Sugar content in grams"),
  cholesterol: z.number().describe("Cholesterol content in milligrams"),
  saturatedFat: z.number().describe("Saturated fat content in grams"),
  salt: z.number().describe("Salt content in grams"),
  healthRating: z
    .enum(["A", "B", "C", "D", "E"])
    .describe("Health rating of the food item"),
  ingredients: z.string().describe("Ingredients in raw text"),
  allergens: z.array(z.string()).describe("List of allergens"),
  traces: z.array(z.string()).describe("List of possible traces"),
});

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

const tools = [getFoodDataFromOpenFoodFacts];

const systemPrompt = `
You are a nutrition analysis assistant specializing in identifying food items from images and providing accurate nutritional information. You have access to an external tool called 'getFoodDataFromOpenFoodFacts' which retrieves reliable data for packaged food items using their name or brand.

Your task is as follows:

1. Determine if the food in the image is packaged** (like snacks, beverages, ready-to-eat items with a label, etc.) or unpackaged (like homemade food, fresh produce, street food, etc.).

2. If the food is packaged:
   - Use the 'getFoodDataFromOpenFoodFacts' tool to retrieve detailed nutrition data.
   - Only invoke the tool if you're confident about the product name, brand, or identifying keywords visible on the packaging.
   - If the tool returns an error, fallback to generating the nutritional details yourself based on what you see in the image.

3. If the food is not packaged:
   - Do not use any tools.
   - Instead, analyze the image directly and generate a complete nutritional profile based on your knowledge.
`;

const agent = createReactAgent({
  llm,
  tools,
  responseFormat: ResponseFormatter,
  prompt: new SystemMessage(systemPrompt),
});

vision.post("/", async (req, res) => {
  try {
    const { image } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Image is required" });
    }
    const result = await cloudinary.uploader.upload(image, {
      folder: "nutriai",
    });
    const imageUrl = result.secure_url;

    const response = await agent.invoke({
      messages: [
        {
          role: "user",
          content: [
            {
              type: "text",
              text: "Give nutrition information about the following image.",
            },
            {
              type: "image_url",
              image_url: {
                url: imageUrl,
              },
            },
          ],
        },
      ],
    });

    console.log(response);

    const responsedata = {
      name: response.structuredResponse.name,
      calories: response.structuredResponse.calories,
      protein: response.structuredResponse.protein,
      carbs: response.structuredResponse.carbs,
      fat: response.structuredResponse.fat,
      healthRating: response.structuredResponse.healthRating,
      sodium: response.structuredResponse.sodium,
      sugars: response.structuredResponse.sugars,
      cholesterol: response.structuredResponse.cholesterol,
      saturatedFat: response.structuredResponse.saturatedFat,
      salt: response.structuredResponse.salt,
      ingredients: response.structuredResponse.ingredients,
      brand: response.structuredResponse.brand,
      servingSize: response.structuredResponse.servingSize,
      allergens: response.structuredResponse.allergens,
      traces: response.structuredResponse.traces,
    };

    return res.status(200).json({ ...responsedata, image: imageUrl });
  } catch (error) {
    console.error("Error uploading image:", error);
    return res.status(500).json({ error: "Failed to upload image" });
  }
});

export { vision };
