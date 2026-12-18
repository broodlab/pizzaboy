import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { redirect } from "react-router";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { PizzaForm } from "~/features/pizzas/common/components/pizza-form";
import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import { storeCreationSuccessNotificationInSession } from "~/utils/notifications/store-creation-success-notification-in-session.server";
import { pizzaSchema } from "~/features/pizzas/common/schemas";

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = await parseWithZod(formData, {
    async: true,
    schema: pizzaSchema,
  });

  if (submission.status !== "success") {
    return submission.reply();
  }

  if (submission.status === "success") {
    const { description, name, recipeItems } = submission.value;

    const { id } = await prisma.pizza.create({
      data: {
        description,
        name,
        recipeItems: {
          create: recipeItems.map(({ ingredientId, quantity }, index) => ({
            index,
            ingredient: { connect: { id: ingredientId } },
            quantity,
          })),
        },
        user: {
          connect: {
            name: "pizzaboy",
          },
        },
      },
    });

    const cookieHeaderValue = await storeCreationSuccessNotificationInSession({
      editionPath: `/pizzas/${id}/edit/`,
      entity: "pizza",
      name,
      request,
    });
    return redirect("/pizzas", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  return prisma.ingredient.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
};

export default function CreatePizza({
  actionData,
  loaderData: ingredients,
}: Route.ComponentProps) {
  const formConfig = useForm({
    lastResult: actionData,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: pizzaSchema }),
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Create Pizza</PageTitle>
        <PageIntro>
          Create a pizza that will be offered to your guests on the menu..
        </PageIntro>
      </PageHeader>
      <PizzaForm formConfig={formConfig} ingredients={ingredients} />
    </Page>
  );
}
