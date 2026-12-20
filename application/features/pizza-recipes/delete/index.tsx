import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import type { EntityData } from "~/types/entities";
import { Button } from "~/components/button";
import { backNavigationIntent } from "~/types";
import { storeDeletionSuccessNotificationInSession } from "~/utils/notifications/store-deletion-success-notification-in-session.server";
import { storeEntityNotFoundNotificationInSession } from "~/utils/notifications/store-entity-not-found-notification-in-session.server";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";

export const action = async ({ params: { id }, request }: Route.ActionArgs) => {
  const pizzaRecipe = await prisma.pizzaRecipe.findFirst({
    select: { name: true },
    where: { id },
  });

  if (pizzaRecipe === null) {
    const cookieHeaderValue = await storeEntityNotFoundNotificationInSession({
      entity: "pizza recipe",
      request,
    });
    return redirect("/pizza-recipes", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }

  await prisma.pizzaRecipe.delete({
    where: { id },
  });

  const cookieHeaderValue = await storeDeletionSuccessNotificationInSession({
    entity: "pizza recipe",
    name: pizzaRecipe.name,
    request,
  });
  return redirect("/pizza-recipes", {
    headers: { "Set-Cookie": cookieHeaderValue },
  });
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const pizzaRecipe = await prisma.pizzaRecipe.findFirst({
    select: { name: true },
    where: { id },
  });

  if (pizzaRecipe === null) {
    throw data({ entity: "pizza recipe" } satisfies EntityData, {
      status: 404,
    });
  }

  return pizzaRecipe;
};

export default function DeletePizzaRecipe({
  loaderData: { name },
}: Route.ComponentProps) {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Delete Pizza Recipe</PageTitle>
        <PageIntro>
          Are you sure you want to delete the pizza recipe{" "}
          <span className="font-bold">{name}</span>? This action cannot be
          undone.
        </PageIntro>
      </PageHeader>
      <Form method="post">
        <div className="flex flex-col gap-2 sm:flex-row">
          <Button type="submit" variant="destructive">
            Delete
          </Button>
          <Button
            nativeButton={false}
            render={
              <Link state={{ ...backNavigationIntent }} to="/pizza-recipes">
                Cancel
              </Link>
            }
            variant="outline"
          />
        </div>
      </Form>
    </Page>
  );
}
