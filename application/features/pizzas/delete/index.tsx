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
  const pizza = await prisma.pizza.findFirst({
    select: { name: true },
    where: { id },
  });

  if (pizza === null) {
    const cookieHeaderValue = await storeEntityNotFoundNotificationInSession({
      entity: "pizza",
      request,
    });
    return redirect("/pizzas", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }

  await prisma.pizza.delete({
    where: { id },
  });

  const cookieHeaderValue = await storeDeletionSuccessNotificationInSession({
    entity: "pizza",
    name: pizza.name,
    request,
  });
  return redirect("/pizzas", {
    headers: { "Set-Cookie": cookieHeaderValue },
  });
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const pizza = await prisma.pizza.findFirst({
    select: { name: true },
    where: { id },
  });

  if (pizza === null) {
    throw data({ entity: "pizza" } satisfies EntityData, {
      status: 404,
    });
  }

  return pizza;
};

export default function DeletePizza({
  loaderData: { name },
}: Route.ComponentProps) {
  return (
    <Page>
      <PageHeader>
        <PageTitle>Delete Pizza</PageTitle>
        <PageIntro>
          Are you sure you want to delete pizza{" "}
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
              <Link state={{ ...backNavigationIntent }} to="/pizzas">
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
