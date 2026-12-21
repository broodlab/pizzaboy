import { prefix, route, type RouteConfigEntry } from "@react-router/dev/routes";

export const doughRecipesRoutes: RouteConfigEntry[] = [
  ...prefix("dough-recipes", [
    route("", "./features/dough-recipes/view-all/index.tsx", [
      route("filter", "./features/dough-recipes/view-all/filter/index.tsx"),
    ]),
    route(":id/delete", "./features/dough-recipes/delete/index.tsx"),
    route(":id/edit", "./features/dough-recipes/edit/index.tsx"),
    route("create", "./features/dough-recipes/create/index.tsx"),
  ]),
];
