import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { redirect } from "react-router";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import { doughSchema } from "~/features/doughs/common/schemas";
import { DoughForm } from "~/features/doughs/common/components/dough-form";
import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import { storeCreationSuccessNotificationInSession } from "~/utils/notifications/store-creation-success-notification-in-session.server";

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const submission = await parseWithZod(formData, {
    async: true,
    schema: doughSchema,
  });

  if (submission.status !== "success") {
    return submission.reply();
  }

  if (submission.status === "success") {
    const { description, name, recipeItems } = submission.value;

    const { id } = await prisma.dough.create({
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
      editionPath: `/doughs/${id}/edit/`,
      entity: "dough",
      name,
      request,
    });
    return redirect("/doughs", {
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

export default function CreateDough({
  actionData,
  loaderData: ingredients,
}: Route.ComponentProps) {
  const formConfig = useForm({
    lastResult: actionData,
    onValidate: ({ formData }) =>
      parseWithZod(formData, { schema: doughSchema }),
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Create Dough</PageTitle>
        <PageIntro>
          Create a dough that will be offered to your guests on the menu.
        </PageIntro>
      </PageHeader>
      <DoughForm formConfig={formConfig} ingredients={ingredients} />
    </Page>
  );
}
