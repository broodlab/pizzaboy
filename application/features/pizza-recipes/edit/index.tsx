import type { Route } from "./+types";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import prisma from "~/utils/prisma.server";
import { data, redirect } from "react-router";
import { storeEntityNotFoundNotificationInSession } from "~/utils/notifications/store-entity-not-found-notification-in-session.server";
import { PizzaRecipeForm } from "~/features/pizza-recipes/common/components/pizza-recipe-form";
import type { EntityData } from "~/types/entities";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { storeEditionSuccessNotificationInSession } from "~/utils/notifications/store-edition-success-notification-in-session.server";
import { pizzaRecipeSchema } from "~/features/pizza-recipes/common/schemas";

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

  const formData = await request.formData();
  const submission = await parseWithZod(formData, {
    async: true,
    schema: pizzaRecipeSchema,
  });

  if (submission.status !== "success") {
    return submission.reply();
  }

  if (submission.status === "success") {
    const { description, name, recipeItems } = submission.value;

    await prisma.pizzaRecipe.update({
      data: {
        description,
        name,
        recipeItems: {
          create: recipeItems.map(({ ingredientId, quantity }, index) => ({
            index,
            ingredient: { connect: { id: ingredientId } },
            quantity,
          })),
          deleteMany: {},
        },
      },
      where: { id },
    });

    const cookieHeaderValue = await storeEditionSuccessNotificationInSession({
      editionPath: `/pizza-recipes/${id}/edit/`,
      entity: "pizza recipe",
      name,
      request,
    });
    return redirect("/pizza-recipes", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const [pizzaRecipe, ingredients] = await Promise.all([
    prisma.pizzaRecipe.findFirst({
      select: {
        description: true,
        name: true,
        recipeItems: {
          orderBy: { index: "asc" },
          select: {
            index: true,
            ingredientId: true,
            ingredient: {
              select: { id: true, name: true },
            },
            quantity: true,
          },
        },
      },
      where: { id },
    }),
    prisma.ingredient.findMany({
      orderBy: { name: "asc" },
      select: { id: true, name: true },
    }),
  ]);

  if (pizzaRecipe === null) {
    throw data({ entity: "pizza recipe" } satisfies EntityData, {
      status: 404,
    });
  }

  return {
    pizzaRecipe,
    ingredients,
  };
};

export default function EditPizzaRecipe({
  actionData,
  loaderData: { pizzaRecipe, ingredients },
}: Route.ComponentProps) {
  const { description, name, recipeItems } = pizzaRecipe;

  const formConfig = useForm({
    defaultValue: {
      description,
      name,
      recipeItems: recipeItems.map(({ ingredient, quantity }) => ({
        ingredientId: ingredient.id,
        name: ingredient.name,
        quantity,
      })),
    },
    lastResult: actionData,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: pizzaRecipeSchema }),
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Edit Pizza Recipe</PageTitle>
        <PageIntro>A pizza recipe is an integral part of the menu.</PageIntro>
      </PageHeader>
      <PizzaRecipeForm formConfig={formConfig} ingredients={ingredients} />
    </Page>
  );
}
