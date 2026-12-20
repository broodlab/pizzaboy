import { prefix, route, type RouteConfigEntry } from "@react-router/dev/routes";

export const pizzaRecipesRoutes: RouteConfigEntry[] = [
  ...prefix("pizza-recipes", [
    route("", "./features/pizza-recipes/view-all/index.tsx", [
      route("filter", "./features/pizza-recipes/view-all/filter/index.tsx"),
    ]),
    route(":id/delete", "./features/pizza-recipes/delete/index.tsx"),
    route(":id/edit", "./features/pizza-recipes/edit/index.tsx"),
    route("create", "./features/pizza-recipes/create/index.tsx"),
  ]),
];
