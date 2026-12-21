import { data, Form, Link, redirect } from "react-router";
import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import type { EntityData } from "~/types/entities";
import { Button } from "~/components/button";
import { backNavigationIntent } from "~/types";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { storeDeletionSuccessNotificationInSession } from "~/utils/notifications/store-deletion-success-notification-in-session.server";
import { storeEntityNotFoundNotificationInSession } from "~/utils/notifications/store-entity-not-found-notification-in-session.server";

export const action = async ({ params: { id }, request }: Route.ActionArgs) => {
  const doughRecipe = await prisma.doughRecipe.findFirst({
    select: { name: true },
    where: { id },
  });

  if (doughRecipe === null) {
    const cookieHeaderValue = await storeEntityNotFoundNotificationInSession({
      entity: "dough recipe",
      request,
    });
    return redirect("/dough-recipes", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }

  await prisma.doughRecipe.delete({
    where: { id },
  });

  const cookieHeaderValue = await storeDeletionSuccessNotificationInSession({
    entity: "dough recipe",
    name: doughRecipe.name,
    request,
  });
  return redirect("/dough-recipes", {
    headers: { "Set-Cookie": cookieHeaderValue },
  });
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const doughRecipe = await prisma.doughRecipe.findFirst({
    select: { name: true },
    where: { id },
  });

  if (doughRecipe === null) {
    throw data({ entity: "dough recipe" } satisfies EntityData, {
      status: 404,
    });
  }

  return doughRecipe;
};

export default function DeleteDoughRecipe({
  loaderData: { name },
}: Route.ComponentProps) {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Delete Dough Recipe</PageTitle>
        <PageIntro>
          Are you sure you want to delete the dough recipe{" "}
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
              <Link state={{ ...backNavigationIntent }} to="/dough-recipes">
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
