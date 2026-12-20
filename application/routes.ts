import { type RouteConfig } from "@react-router/dev/routes";
import { ingredientsRoutes } from "./features/ingredients/routes";
import { doughsRoutes } from "./features/doughs/routes";
import { pizzaRecipesRoutes } from "./features/pizza-recipes/routes";
import { sizesRoutes } from "./features/sizes/routes";

export default [
  ...doughsRoutes,
  ...ingredientsRoutes,
  ...pizzaRecipesRoutes,
  ...sizesRoutes,
] satisfies RouteConfig;
