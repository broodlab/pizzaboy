import { z } from "zod/v4";
import { descriptionMaxLength, nameMaxLength } from "~/configs/schema-rules";
import { recipeItemsSchema } from "~/types/schemas";

export const pizzaRecipeNameSchema = z.string().max(nameMaxLength);

export const pizzaRecipeSchema = z.object({
  description: z.string().max(descriptionMaxLength).optional(),
  name: pizzaRecipeNameSchema,
  recipeItems: recipeItemsSchema,
});
