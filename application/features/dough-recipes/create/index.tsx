import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { redirect } from "react-router";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { doughRecipeSchema } from "~/features/dough-recipes/common/schemas";
import { DoughRecipeForm } from "~/features/dough-recipes/common/components/dough-recipe-form";
import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import { storeCreationSuccessNotificationInSession } from "~/utils/notifications/store-creation-success-notification-in-session.server";

export const action = async ({ request }: Route.ActionArgs) => {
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

    const { id } = await prisma.doughRecipe.create({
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

export const loader = async ({ request }: Route.LoaderArgs) => {
  return prisma.ingredient.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true },
  });
};

export default function CreateDoughRecipe({
  actionData,
  loaderData: ingredients,
}: Route.ComponentProps) {
  const formConfig = useForm({
    lastResult: actionData,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: doughRecipeSchema }),
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Create Dough Recipe</PageTitle>
        <PageIntro>
          Create a dough recipe that will be offered to your guests on the menu.
        </PageIntro>
      </PageHeader>
      <DoughRecipeForm formConfig={formConfig} ingredients={ingredients} />
    </Page>
  );
}
