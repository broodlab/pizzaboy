import type { Route } from "./+types";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import prisma from "~/utils/prisma.server";
import { data, redirect } from "react-router";
import { doughRecipeSchema } from "~/features/dough-recipes/common/schemas";
import { DoughRecipeForm } from "~/features/dough-recipes/common/components/dough-recipe-form";
import type { EntityData } from "~/types/entities";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { storeEditionSuccessNotificationInSession } from "~/utils/notifications/store-edition-success-notification-in-session.server";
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

  const formData = await request.formData();
  const submission = await parseWithZod(formData, {
    async: true,
    schema: doughRecipeSchema,
  });

  if (submission.status !== "success") {
    return submission.reply();
  }

  if (submission.status === "success") {
    const { description, name, recipeItems } = submission.value;

    await prisma.doughRecipe.update({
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
      editionPath: `/dough-recipes/${id}/edit/`,
      entity: "dough recipe",
      name,
      request,
    });
    return redirect("/dough-recipes", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const [doughRecipe, ingredients] = await Promise.all([
    prisma.doughRecipe.findFirst({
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

  if (doughRecipe === null) {
    throw data({ entity: "dough recipe" } satisfies EntityData, {
      status: 404,
    });
  }

  return {
    doughRecipe,
    ingredients,
  };
};

export default function EditDoughRecipe({
  actionData,
  loaderData: { doughRecipe, ingredients },
}: Route.ComponentProps) {
  const { description, name, recipeItems } = doughRecipe;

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
      parseWithZod(formData, { schema: doughRecipeSchema }),
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Edit Dough Recipe</PageTitle>
        <PageIntro>
          A dough recipe is an integral part of a pizza recipe.
        </PageIntro>
      </PageHeader>
      <DoughRecipeForm formConfig={formConfig} ingredients={ingredients} />
    </Page>
  );
}
