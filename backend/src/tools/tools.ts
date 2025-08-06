import { DynamicStructuredTool } from "langchain/tools";
import { z } from "zod";

export const getFoodDataFromOpenFoodFacts = new DynamicStructuredTool({
  name: "getFoodDataFromOpenFoodFacts",
  description: "Get food data from Open Food Facts by food name",
  schema: z.object({
    foodName: z.string(),
  }),
  func: async ({ foodName }) => {
    /**
     * Fetch food data from Open Food Facts API.
     */
    const response = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        foodName
      )}&search_simple=1&action=process&json=1`
    );

    console.log(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
        foodName
      )}&search_simple=1&action=process&json=1`
    );

    const data = await response.json();

    if (!data.products || data.products.length === 0) {
      return `No data found for food item: ${foodName}`;
    }

    const product = data.products[0];

    if (!product) {
      return {
        name: foodName,
        error: "No product data found for the given food name.",
      };
    }

    const nutriments = product.nutriments ?? {};

    const getNutrient = (key: string): number | null => {
      const val = nutriments[`${key}_100g`] ?? nutriments[key];
      return val !== undefined ? Number(val) : null;
    };

    console.log({
      brand: (product.brands ?? "").split(",")[0].trim(),
      name: product.product_name ?? "Unknown Product",
      servingSize: product.serving_size ?? "Unknown",
      calories: getNutrient("energy-kcal"),
      protein: getNutrient("proteins"),
      carbs: getNutrient("carbohydrates"),
      fat: getNutrient("fat"),
      sodium: getNutrient("sodium"),
      sugars: getNutrient("sugars"),
      cholesterol: getNutrient("cholesterol"),
      saturatedFat: getNutrient("saturated-fat"),
      salt: getNutrient("salt"),
      healthRating: (product.nutriscore_grade ?? "N/A").toUpperCase(),
      allergens: Array.isArray(product.allergens_tags)
        ? product.allergens_tags.map((a: string) => a.replace(/^en:/, ""))
        : [],
      traces: Array.isArray(product.traces_tags)
        ? product.traces_tags.map((t: string) => t.replace(/^en:/, ""))
        : [],
      ingredients: product.ingredients_text ?? "",
    });

    return {
      brand: (product.brands ?? "").split(",")[0].trim(),
      name: product.product_name ?? "Unknown Product",
      servingSize: product.serving_size ?? "Unknown",
      calories: getNutrient("energy-kcal"),
      protein: getNutrient("proteins"),
      carbs: getNutrient("carbohydrates"),
      fat: getNutrient("fat"),
      sodium: getNutrient("sodium"),
      sugars: getNutrient("sugars"),
      cholesterol: getNutrient("cholesterol"),
      saturatedFat: getNutrient("saturated-fat"),
      salt: getNutrient("salt"),
      healthRating: (product.nutriscore_grade ?? "N/A").toUpperCase(),
      allergens: Array.isArray(product.allergens_tags)
        ? product.allergens_tags.map((a: string) => a.replace(/^en:/, ""))
        : [],
      traces: Array.isArray(product.traces_tags)
        ? product.traces_tags.map((t: string) => t.replace(/^en:/, ""))
        : [],
      ingredients: product.ingredients_text ?? "",
    };
  },
});
