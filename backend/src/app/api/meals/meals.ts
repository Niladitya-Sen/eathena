import { Router } from "express";
import { z } from "zod";
import { PrismaClient } from "../../../generated/prisma";
import { jwtValidator, validator } from "../../../validators/validator";

const meals = Router();

const prisma = new PrismaClient();

const CreateMealSchema = z.object({
  body: z.object({
    name: z
      .string({
        required_error: "Name is required",
        invalid_type_error: "Name must be a string",
      })
      .min(1, "Name is required"),
    calories: z
      .number({
        required_error: "Calories are required",
        invalid_type_error: "Calories must be a number",
      })
      .min(0, "Calories must be a positive number"),
    protein: z
      .number({
        required_error: "Protein is required",
        invalid_type_error: "Protein must be a number",
      })
      .min(0, "Protein must be a positive number"),
    carbs: z
      .number({
        required_error: "Carbs are required",
        invalid_type_error: "Carbs must be a number",
      })
      .min(0, "Carbs must be a positive number"),
    fats: z
      .number({
        required_error: "Fats are required",
        invalid_type_error: "Fats must be a number",
      })
      .min(0, "Fats must be a positive number"),
    cholesterol: z
      .number()
      .min(0, "Cholesterol must be a positive number")
      .optional(),
    sodium: z.number().min(0, "Sodium must be a positive number").optional(),
    saturatedFat: z
      .number()
      .min(0, "Saturated fat must be a positive number")
      .optional(),
    sugars: z.number().min(0, "Sugars must be a positive number").optional(),
    salt: z.number().min(0, "Salt must be a positive number").optional(),
    allergens: z.array(z.string()).optional(),
    traces: z.array(z.string()).optional(),
    ingredients: z.string().optional(),
    healthRating: z.string({
      required_error: "Health rating is required",
      invalid_type_error: "Health rating must be a string",
    }),
    imageURL: z.string().url().optional(),
    brand: z.string().optional(),
  }),
});

const GetWeeklyProgressSchema = z.object({
  query: z.object({
    startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
      message: "Start date must be a valid date string",
    }),
    endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
      message: "End date must be a valid date string",
    }),
  }),
});

const GetMonthlyProgressSchema = z.object({
  query: z.object({
    month: z.enum(
      [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      {
        required_error: "Month is required",
        invalid_type_error: "Month must be a valid month abbreviation",
      }
    ),
  }),
});

const GetYearlyProgressSchema = z.object({
  query: z.object({
    year: z.string().refine(
      (val) => {
        const year = parseInt(val, 10);
        return year >= 2000 && year <= new Date().getFullYear();
      },
      {
        message: "Year must be a valid year between 2000 and the current year",
      }
    ),
  }),
});

const GetMealsSchema = z.object({
  query: z.object({
    today: z.enum(["true", "false"]).optional(),
  }),
});

meals.use(jwtValidator);

meals.get("/", validator(GetMealsSchema), async (req, res) => {
  try {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }
    const { today } = req.query as z.infer<typeof GetMealsSchema>["query"];
    if (today === "true") {
      const today = new Date();
      const utcDate = new Date(
        Date.UTC(
          today.getUTCFullYear(),
          today.getUTCMonth(),
          today.getUTCDate()
        )
      );

      const mealList = await prisma.meals.findMany({
        where: {
          userId: parseInt(userId, 10),
          date: utcDate,
        },
        select: {
          id: true,
          name: true,
          calories: true,
          protein: true,
          carbs: true,
          fats: true,
          healthRating: true,
          imageURL: true,
          brand: true,
          date: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: 3,
      });
      return res.status(200).json(mealList);
    }

    const mealList = await prisma.meals.findMany({
      where: {
        userId: parseInt(userId, 10),
      },
      select: {
        id: true,
        name: true,
        calories: true,
        protein: true,
        carbs: true,
        fats: true,
        healthRating: true,
        imageURL: true,
        brand: true,
        date: true,
        allergens: true,
        traces: true,
        ingredients: true,
        cholesterol: true,
        sodium: true,
        saturatedFat: true,
        sugars: true,
        salt: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });
    res.status(200).json(mealList);
  } catch (error) {
    console.error("Error fetching meals:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

meals.post("/", validator(CreateMealSchema), async (req, res) => {
  try {
    const {
      name,
      brand,
      calories,
      protein,
      carbs,
      fats,
      healthRating,
      allergens,
      traces,
      ingredients,
      cholesterol,
      sodium,
      saturatedFat,
      sugars,
      salt,
      imageURL,
    } = req.body as z.infer<typeof CreateMealSchema>["body"];

    const userId = req.headers["x-user-id"] as string;

    const newMeal = await prisma.meals.create({
      data: {
        name,
        calories,
        protein,
        carbs,
        fats,
        userId: parseInt(userId, 10),
        healthRating,
        imageURL: imageURL,
        brand: brand,
        allergens: allergens ? JSON.stringify(allergens) : "[]",
        traces: traces ? JSON.stringify(traces) : "[]",
        ingredients,
        cholesterol,
        sodium,
        saturatedFat,
        sugars,
        salt,
      },
    });

    const today = new Date();
    const utcDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );

    await prisma.intakeProgress.upsert({
      where: {
        userId_date: {
          userId: parseInt(userId, 10),
          date: utcDate,
        },
      },
      update: {
        calories: { increment: calories },
        protein: { increment: protein },
        carbs: { increment: carbs },
        fats: { increment: fats },
      },
      create: {
        userId: parseInt(userId, 10),
        calories,
        protein,
        carbs,
        fats,
        goalCalories: calories,
        goalProtein: protein,
        goalCarbs: carbs,
        goalFats: fats,
        date: utcDate,
      },
    });

    res.status(201).json(newMeal);
  } catch (error) {
    console.error("Error creating meal:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

meals.get("/todays-progress", async (req, res) => {
  const userId = req.headers["x-user-id"] as string;

  if (!userId) {
    return res.status(400).json({ error: "User ID is required" });
  }

  try {
    const today = new Date();
    const utcDate = new Date(
      Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate())
    );

    const intake = await prisma.intakeProgress.findUnique({
      where: {
        userId_date: {
          userId: parseInt(userId, 10),
          date: utcDate,
        },
      },
    });

    res.status(200).json({ ...intake });
  } catch (error) {
    console.error("Error fetching today's progress:", error);
    res.status(500).json({ error: "Internal server error" });
  }
});

meals.get(
  "/progress-weekly",
  validator(GetWeeklyProgressSchema),
  async (req, res) => {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const { startDate, endDate } = req.query as z.infer<
      typeof GetWeeklyProgressSchema
    >["query"];

    try {
      const progress = await prisma.intakeProgress.findMany({
        where: {
          userId: parseInt(userId, 10),
          date: {
            gte: new Date(startDate),
            lte: new Date(endDate),
          },
        },
        select: {
          id: true,
          calories: true,
          protein: true,
          carbs: true,
          fats: true,
          date: true,
        },
      });
      const maxCalories = Math.max(...progress.map((meal) => meal.calories));
      const minCalories = Math.min(...progress.map((meal) => meal.calories));
      const avgCalories =
        progress.reduce((sum, meal) => sum + meal.calories, 0) /
        (progress.length ?? 1);

      const totalCalories = progress.reduce(
        (sum, meal) => sum + meal.calories,
        0
      );
      const totalProtein = progress.reduce(
        (sum, meal) => sum + meal.protein,
        0
      );
      const totalCarbs = progress.reduce((sum, meal) => sum + meal.carbs, 0);
      const totalFats = progress.reduce((sum, meal) => sum + meal.fats, 0);

      return res.status(200).json({
        progress,
        maxCalories,
        minCalories,
        avgCalories,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFats,
      });
    } catch (error) {
      console.error("Error fetching weekly progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

meals.get(
  "/progress-monthly",
  validator(GetMonthlyProgressSchema),
  async (req, res) => {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const { month } = req.query as z.infer<
      typeof GetMonthlyProgressSchema
    >["query"];

    // Month mapping
    const monthKey: Record<string, number> = {
      Jan: 0,
      Feb: 1,
      Mar: 2,
      Apr: 3,
      May: 4,
      Jun: 5,
      Jul: 6,
      Aug: 7,
      Sep: 8,
      Oct: 9,
      Nov: 10,
      Dec: 11,
    };

    const selectedMonthIndex = monthKey[month];
    if (selectedMonthIndex === undefined) {
      return res.status(400).json({ error: "Invalid month format" });
    }

    const year = new Date().getUTCFullYear(); // Use current year
    const startDate = new Date(Date.UTC(year, selectedMonthIndex, 1));
    const endDate = new Date(Date.UTC(year, selectedMonthIndex + 1, 1)); // 1st of next month

    try {
      const progress = await prisma.intakeProgress.findMany({
        where: {
          userId: parseInt(userId, 10),
          date: {
            gte: startDate,
            lt: endDate,
          },
        },
        orderBy: { date: "asc" },
      });

      const maxCalories = Math.max(...progress.map((meal) => meal.calories));
      const minCalories = Math.min(...progress.map((meal) => meal.calories));
      const avgCalories =
        progress.reduce((sum, meal) => sum + meal.calories, 0) /
        (progress.length ?? 1);

      const totalCalories = progress.reduce(
        (sum, meal) => sum + meal.calories,
        0
      );
      const totalProtein = progress.reduce(
        (sum, meal) => sum + meal.protein,
        0
      );
      const totalCarbs = progress.reduce((sum, meal) => sum + meal.carbs, 0);
      const totalFats = progress.reduce((sum, meal) => sum + meal.fats, 0);

      res.status(200).json({
        progress,
        maxCalories,
        minCalories,
        avgCalories,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFats,
      });
    } catch (error) {
      console.error("Error fetching monthly progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

meals.get(
  "/progress-yearly",
  validator(GetYearlyProgressSchema),
  async (req, res) => {
    const userId = req.headers["x-user-id"] as string;
    if (!userId) {
      return res.status(400).json({ error: "User ID is required" });
    }

    const { year } = req.query as z.infer<
      typeof GetYearlyProgressSchema
    >["query"];

    try {
      const progress = await prisma.intakeProgress.findMany({
        where: {
          userId: parseInt(userId, 10),
          date: {
            gte: new Date(Date.UTC(parseInt(year, 10), 0, 1, 0, 0, 0, 0)),
            lt: new Date(Date.UTC(parseInt(year, 10), 11, 31, 23, 59, 59, 999)),
          },
        },
        orderBy: { date: "asc" },
      });

      const maxCalories = Math.max(...progress.map((meal) => meal.calories));
      const minCalories = Math.min(...progress.map((meal) => meal.calories));
      const avgCalories =
        progress.reduce((sum, meal) => sum + meal.calories, 0) /
        (progress.length ?? 1);

      const totalCalories = progress.reduce(
        (sum, meal) => sum + meal.calories,
        0
      );
      const totalProtein = progress.reduce(
        (sum, meal) => sum + meal.protein,
        0
      );
      const totalCarbs = progress.reduce((sum, meal) => sum + meal.carbs, 0);
      const totalFats = progress.reduce((sum, meal) => sum + meal.fats, 0);

      res.status(200).json({
        progress,
        maxCalories,
        minCalories,
        avgCalories,
        totalCalories,
        totalProtein,
        totalCarbs,
        totalFats,
      });
    } catch (error) {
      console.error("Error fetching yearly progress:", error);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

export { meals };
