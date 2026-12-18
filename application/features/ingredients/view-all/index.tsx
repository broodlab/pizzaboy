import type { Route } from "./+types";
import prisma from "~/utils/prisma.server";
import {
  data,
  Form,
  Link,
  Outlet,
  redirect,
  useLocation,
  useSearchParams,
} from "react-router";
import {
  FunnelPlus as FilterIcon,
  FunnelX as ClearFilterIcon,
  InfoIcon,
  Plus as CreateIcon,
  SquarePen as EditIcon,
  Trash2 as DeleteIcon,
} from "lucide-react";
import type { FC } from "react";
import { Button } from "~/components/button";
import { useScripting } from "~/hooks/use-scripting";
import type { FoodCategory } from "~/prisma/client";
import { foodCategories } from "~/types/food-categories";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "~/components/table";
import { Notifications } from "~/utils/notifications";
import { storeDeletionSuccessNotificationInSession } from "~/utils/notifications/store-deletion-success-notification-in-session.server";
import { storeEntityNotFoundNotificationInSession } from "~/utils/notifications/store-entity-not-found-notification-in-session.server";
import { commitSession, getSession } from "~/utils/sessions.server";
import type { RawNotification } from "~/utils/notifications/types";
import { Page, PageHeader, PageIntro, PageTitle } from "~/components/page";
import { Card, CardContent } from "~/components/card";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "~/components/alert-dialog";
import { Actions } from "~/components/actions";

export const action = async ({ request }: Route.ActionArgs) => {
  const formData = await request.formData();
  const id = formData.get("id") as string;

  const ingredient = await prisma.ingredient.findFirst({
    select: { name: true, recipeItems: { select: { id: true } } },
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

  await prisma.ingredient.delete({
    where: { id },
  });

  const cookieHeaderValue = await storeDeletionSuccessNotificationInSession({
    entity: "ingredient",
    name: ingredient!.name,
    request,
  });
  return redirect("/ingredients", {
    headers: { "Set-Cookie": cookieHeaderValue },
  });
};

export const loader = async ({ request }: Route.LoaderArgs) => {
  const session = await getSession(request.headers.get("Cookie"));
  const rawNotification: RawNotification = {
    rawNotification: session.get("notification"),
  };
  const searchParams = new URLSearchParams(new URL(request.url).search);

  let category: undefined | FoodCategory;
  if (searchParams.has("category")) {
    category = searchParams.get("category") as FoodCategory;
    if (!foodCategories.includes(category)) {
      return data(
        { ...rawNotification, ingredients: [] },
        { headers: { "Set-Cookie": await commitSession(session) } },
      );
    }
  }

  let name: undefined | string;
  if (searchParams.has("name")) {
    name = searchParams.get("name") as string;
  }

  const ingredients = await prisma.ingredient.findMany({
    select: {
      category: true,
      id: true,
      name: true,
      recipeItems: {
        select: {
          id: true,
        },
      },
    },
    where: {
      category,
      name: {
        contains: name,
      },
    },
  });

  return data(
    { ...rawNotification, ingredients },
    { headers: { "Set-Cookie": await commitSession(session) } },
  );
};

export default function Ingredients({
  loaderData: { ingredients },
}: Route.ComponentProps) {
  const location = useLocation();
  const visibleFilterForm = location.pathname.includes("/filter");
  const [searchParams] = useSearchParams();

  return (
    <Page>
      <PageHeader>
        <PageTitle>Ingredients</PageTitle>
        <PageIntro>Search and manage your ingredients.</PageIntro>
      </PageHeader>
      <div>
        <Notifications />
      </div>
      <div className="flex flex-col gap-4">
        <Actions alignment="right">
          <Button
            nativeButton={false}
            render={
              <Link
                to={{ pathname: "filter", search: searchParams.toString() }}
              >
                <FilterIcon /> Filter
              </Link>
            }
            variant="outline"
          />
          <Button
            nativeButton={false}
            render={
              <Link to="/ingredients">
                <ClearFilterIcon /> Clear
              </Link>
            }
            variant="outline"
          />
          <Button
            nativeButton={false}
            render={
              <Link
                to={{ pathname: "create", search: searchParams.toString() }}
              >
                <CreateIcon /> Create
              </Link>
            }
            variant={visibleFilterForm ? "outline" : "default"}
          />
        </Actions>
        <div>
          <Outlet />
        </div>
        <Card>
          <CardContent>
            <Table>
              <TableHeader className="hidden md:table-header-group">
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Category</TableHead>
                  <TableHead>Recipes</TableHead>
                  <TableHead></TableHead>
                </TableRow>
              </TableHeader>
              {ingredients.length === 0 && (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={4}>
                      <div className="items-top flex flex-row gap-2">
                        <InfoIcon className="size-5 text-blue-500" />
                        <span>No ingredients or no matching filter(s).</span>
                      </div>
                    </TableCell>
                  </TableRow>
                </TableBody>
              )}
              {ingredients.length > 0 && (
                <TableBody>
                  {ingredients.map(({ category, id, name, recipeItems }) => (
                    <TableRow key={id}>
                      <TableCell className="block max-w-50 truncate text-lg font-semibold max-[768px]:max-w-140 max-[750px]:max-w-130 max-[700px]:max-w-120 max-[650px]:max-w-110 max-[600px]:max-w-100 max-[550px]:max-w-90 max-[500px]:max-w-80 max-[450px]:max-w-70 max-[400px]:max-w-60 max-[350px]:max-w-50 max-[300px]:max-w-40 md:table-cell md:max-w-50 md:text-base md:font-normal">
                        <Link
                          to={{
                            pathname: `${id}/edit`,
                            search: searchParams.toString(),
                          }}
                        >
                          {name}
                        </Link>
                      </TableCell>
                      <TableCell
                        className="block pt-0 pb-0 before:content-[attr(data-label)] md:table-cell md:pt-2 md:pb-2 md:before:content-none"
                        data-label="Category: "
                      >
                        {category}
                      </TableCell>
                      <TableCell
                        className="block before:content-[attr(data-label)] md:table-cell md:before:content-none"
                        data-label="Recipes: "
                      >
                        {recipeItems.length}
                      </TableCell>
                      <TableCell>
                        <ActionLinks
                          deletable={recipeItems.length === 0}
                          id={id}
                          name={name}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              )}
            </Table>
          </CardContent>
        </Card>
      </div>
    </Page>
  );
}

const ActionLinks: FC<{ deletable: boolean; id: string; name: string }> = ({
  deletable,
  id,
  name,
}) => {
  const isScripting = useScripting();
  const [searchParams] = useSearchParams();

  let DeleteAction = () => (
    <DeleteIcon
      aria-disabled="true"
      className="size-6 text-red-200 md:size-5"
      tabIndex={-1}
    />
  );

  if (deletable && isScripting) {
    DeleteAction = () => (
      <AlertDialog>
        <AlertDialogTrigger
          nativeButton={false}
          render={
            <DeleteIcon
              className="size-6 cursor-pointer text-red-400 md:size-5"
              role="button"
            />
          }
        ></AlertDialogTrigger>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Ingredient</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete ingredient{" "}
              <span className="font-bold">{name}</span>? This action cannot be
              undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Form method="post">
            <AlertDialogFooter>
              <AlertDialogCancel size="sm">Cancel</AlertDialogCancel>
              <AlertDialogAction name="id" size="sm" type="submit" value={id}>
                Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </Form>
        </AlertDialogContent>
      </AlertDialog>
    );
  } else if (deletable && !isScripting) {
    DeleteAction = () => (
      <Link to={`${id}/delete`}>
        <DeleteIcon className="size-6 text-red-400 md:size-5" />
      </Link>
    );
  }

  return (
    <div className="flex items-center justify-end gap-1.5">
      <Link to={{ pathname: `${id}/edit`, search: searchParams.toString() }}>
        <EditIcon className="-mb-0.5 size-6 text-gray-600 md:size-5" />
      </Link>
      <DeleteAction />
    </div>
  );
};
