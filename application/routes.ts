import { type RouteConfig } from "@react-router/dev/routes";
import { ingredientsRoutes } from "./features/ingredients/routes";
import { doughRecipesRoutes } from "./features/dough-recipes/routes";
import { pizzaRecipesRoutes } from "./features/pizza-recipes/routes";
import { sizesRoutes } from "./features/sizes/routes";

export default [
  ...doughRecipesRoutes,
  ...ingredientsRoutes,
  ...pizzaRecipesRoutes,
  ...sizesRoutes,
] satisfies RouteConfig;
