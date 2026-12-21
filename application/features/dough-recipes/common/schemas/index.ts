import { z } from "zod/v4";
import { descriptionMaxLength, nameMaxLength } from "~/configs/schema-rules";
import { recipeItemsSchema } from "~/types/schemas";

export const doughRecipeNameSchema = z.string().max(nameMaxLength);

export const doughRecipeSchema = z.object({
  description: z.string().max(descriptionMaxLength).optional(),
  name: doughRecipeNameSchema,
  recipeItems: recipeItemsSchema,
});
