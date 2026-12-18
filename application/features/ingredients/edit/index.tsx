import type { Route } from "./+types";
import { useForm } from "@conform-to/react";
import { parseWithZod } from "@conform-to/zod/v4";
import prisma from "~/utils/prisma.server";
import { data, redirect } from "react-router";
import {
  ingredientNameSchema,
  ingredientSchema,
} from "~/features/ingredients/common/schemas";
import { IngredientForm } from "~/features/ingredients/common/components/ingredient-form";
import type { EntityData } from "~/types/entities";
import { storeEditionSuccessNotificationInSession } from "~/utils/notifications/store-edition-success-notification-in-session.server";
import { storeEntityNotFoundNotificationInSession } from "~/utils/notifications/store-entity-not-found-notification-in-session.server";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";

export const action = async ({ params: { id }, request }: Route.ActionArgs) => {
  const ingredient = await prisma.ingredient.findFirst({
    select: { name: true },
    where: { id },
  });

  if (ingredient === null) {
    const cookieHeaderValue = await storeEntityNotFoundNotificationInSession({
      entity: "ingredient",
      request,
    });
    return redirect("/ingredients", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }

  const formData = await request.formData();
  const submission = await parseWithZod(formData, {
    async: true,
    schema: ingredientSchema.extend({
      name: ingredientNameSchema.refine(async (name) => {
        const sameNameCount = await prisma.ingredient.count({
          where: {
            AND: [
              {
                id: {
                  not: id,
                },
              },
              { name },
            ],
          },
        });
        return sameNameCount === 0;
      }, "Unique"),
    }),
  });

  if (submission.status !== "success") {
    return submission.reply();
  }

  if (submission.status === "success") {
    const { category, description, name } = submission.value;
    await prisma.ingredient.update({
      data: {
        category,
        description,
        name,
      },
      where: {
        id,
      },
    });

    const cookieHeaderValue = await storeEditionSuccessNotificationInSession({
      editionPath: `/ingredients/${id}/edit/`,
      entity: "ingredient",
      name,
      request,
    });
    return redirect("/ingredients", {
      headers: { "Set-Cookie": cookieHeaderValue },
    });
  }
};

export const loader = async ({ params: { id } }: Route.LoaderArgs) => {
  const ingredient = await prisma.ingredient.findFirst({
    select: { category: true, description: true, name: true },
    where: { id },
  });

  if (ingredient === null) {
    throw data({ entity: "ingredient" } satisfies EntityData, {
      status: 404,
    });
  }

  return ingredient;
};

export default function EditIngredient({
  actionData,
  loaderData: { name, description, category },
}: Route.ComponentProps) {
  const formConfig = useForm({
    defaultValue: {
      category,
      description,
      name,
    },
    lastResult: actionData,
    onValidate({ formData }) {
      return parseWithZod(formData, { schema: ingredientSchema });
    },
    shouldValidate: "onBlur",
  });

  return (
    <Page>
      <PageHeader>
        <PageTitle>Edit Ingredient</PageTitle>
        <PageIntro>
          Use an unique name and assign a suitable category. A description is
          optional, but might be useful for exotic ingredients.
        </PageIntro>
      </PageHeader>
      <IngredientForm formConfig={formConfig} />
    </Page>
  );
}
