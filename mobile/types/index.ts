// Define application types

export interface User {
  id: string;
  name: string;
  email: string;
  age: number;
  gender: string;
  height: number;
  weight: number;
  goal: GoalType;
  dietaryPreferences: string[];
  allergies: string[];
  activityLevel: ActivityLevel;
  createdAt: string;
}

export interface Food {
  date: Date;
  id: number;
  brand: string | null;
  imageURL: string | null;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fats: number;
  healthRating: string;
};

export interface Meal {
  id: string;
  userId: string;
  name: string;
  time: string;
  date: string;
  foods: FoodEntry[];
  totalCalories: number;
  totalProtein: number;
  totalCarbs: number;
  totalFat: number;
}

export interface FoodEntry {
  food: Food;
  servings: number;
}

export interface NutritionGoal {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface DailyProgress {
  date: string;
  userId: string;
  consumedCalories: number;
  consumedProtein: number;
  consumedCarbs: number;
  consumedFat: number;
  goalCalories: number;
  goalProtein: number;
  goalCarbs: number;
  goalFat: number;
  waterIntake: number;
  completedMeals: number;
}

export type GoalType = 'weightLoss' | 'weightGain' | 'maintenance' | 'muscleGain';

export type ActivityLevel = 'sedentary' | 'lightlyActive' | 'moderatelyActive' | 'veryActive' | 'extremelyActive';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface Conversation {
  id: string;
  userId: string;
  messages: ChatMessage[];
  createdAt: string;
  updatedAt: string;
}