import type { FC } from "react";
import { Fragment } from "react";
import {
  getFormProps,
  getInputProps,
  getTextareaProps,
  type useForm,
} from "@conform-to/react";
import type { z } from "zod/v4";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "~/components/card";
import { Form, Link } from "react-router";
import { Input } from "~/components/input";
import { Textarea } from "~/components/textarea";
import { Button } from "~/components/button";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSeparator,
  FieldSet,
} from "~/components/field";
import { Actions } from "~/components/actions";
import {
  CircleArrowDown as DownIcon,
  CircleArrowUp as UpIcon,
  PlusIcon,
  SearchIcon,
  Trash2 as DeleteIcon,
} from "lucide-react";
import { IngredientsCombobox } from "~/features/pizza-recipes/common/components/ingredients-combobox";
import type { pizzaRecipeSchema } from "~/features/pizza-recipes/common/schemas";

type PizzaRecipeFormProps = {
  formConfig: ReturnType<typeof useForm<z.infer<typeof pizzaRecipeSchema>>>;
  ingredients: Array<{ id: string; name: string }>;
};

export const PizzaRecipeForm: FC<PizzaRecipeFormProps> = ({
  formConfig: [form, fields],
  ingredients,
}) => {
  const recipeItemsFields = fields.recipeItems.getFieldList();

  return (
    <Form {...getFormProps(form)} method="post" onSubmit={form.onSubmit}>
      <button hidden type="submit" />
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Information</CardTitle>
            <CardDescription>
              Use a unique name for the pizza recipe. A description is optional.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              <FieldSet>
                <FieldGroup>
                  <Field data-invalid={!fields.name.valid}>
                    <FieldLabel htmlFor={fields.name.id} required>
                      Name
                    </FieldLabel>
                    <Input
                      {...getInputProps(fields.name, { type: "text" })}
                      autoFocus
                    />
                    <FieldError errors={fields.name.errors} />
                  </Field>
                  <Field data-invalid={!fields.description.valid}>
                    <FieldLabel htmlFor={fields.description.id}>
                      Description
                    </FieldLabel>
                    <Textarea {...getTextareaProps(fields.description)} />
                    <FieldError errors={fields.description.errors} />
                  </Field>
                </FieldGroup>
              </FieldSet>
            </FieldGroup>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Ingredients</CardTitle>
            <CardDescription>
              Assign ingredients to the pizza recipe. You can add as many
              ingredients as you like.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FieldGroup>
              {recipeItemsFields.map((recipeItemsField, index) => {
                const recipeItemFieldSet = recipeItemsField.getFieldset();
                const isFirst = index === 0;
                const isLast = index === recipeItemsFields.length - 1;

                return (
                  <Fragment key={recipeItemsField.key}>
                    <FieldSet>
                      <FieldGroup>
                        <div className="grid grid-cols-12 gap-x-1 gap-y-3">
                          <div className="col-span-12 grid gap-3 sm:col-span-11 sm:border-r sm:pr-6">
                            <div className="flex flex-row items-end">
                              <Field
                                className="grid basis-2/3 gap-3"
                                data-invalid={
                                  !recipeItemFieldSet.ingredientId.valid
                                }
                              >
                                <FieldLabel required>Ingredient</FieldLabel>
                                <IngredientsCombobox
                                  form={form}
                                  ingredients={ingredients}
                                  recipeItemFieldSet={recipeItemFieldSet}
                                />
                                <FieldError
                                  errors={
                                    recipeItemFieldSet.ingredientId.errors
                                  }
                                />
                              </Field>
                              <Button
                                className="basis-1/3"
                                nativeButton={false}
                                render={
                                  <Link className="text-gray-600" to="/todo">
                                    <SearchIcon className="size-6 text-gray-600 md:size-5" />
                                    <span>Browse Ingredients</span>
                                  </Link>
                                }
                                variant="link"
                              />
                            </div>
                            <Field
                              data-invalid={!recipeItemFieldSet.quantity.valid}
                            >
                              <FieldLabel>Quantity</FieldLabel>
                              <Input
                                {...getInputProps(recipeItemFieldSet.quantity, {
                                  type: "text",
                                })}
                              />
                              <FieldError
                                errors={recipeItemFieldSet.quantity.errors}
                              />
                            </Field>
                          </div>
                          <div className="col-span-12 flex flex-row gap-1 sm:col-span-1 sm:flex-col sm:justify-evenly">
                            <Button
                              {...form.remove.getButtonProps({
                                name: fields.recipeItems.name,
                                index,
                              })}
                              className="hidden flex-1 sm:flex"
                              type="submit"
                              variant="ghost"
                            >
                              <DeleteIcon className="hidden size-6 text-red-400 sm:block md:size-6" />
                            </Button>
                            <Button
                              {...form.reorder.getButtonProps({
                                name: fields.recipeItems.name,
                                from: index,
                                to: index - 1,
                              })}
                              className="hidden flex-1 sm:flex"
                              disabled={isFirst}
                              type="submit"
                              variant="ghost"
                            >
                              <UpIcon className="hidden size-6 text-gray-600 sm:block md:size-6" />
                            </Button>
                            <Button
                              {...form.reorder.getButtonProps({
                                name: fields.recipeItems.name,
                                from: index,
                                to: index + 1,
                              })}
                              className="hidden flex-1 sm:flex"
                              disabled={isLast}
                              type="submit"
                              variant="ghost"
                            >
                              <DownIcon className="hidden size-6 text-gray-600 sm:block md:size-6" />
                            </Button>
                            <Button
                              {...form.reorder.getButtonProps({
                                name: fields.recipeItems.name,
                                from: index,
                                to: index - 1,
                              })}
                              className="flex-1 sm:hidden"
                              disabled={isFirst}
                              type="submit"
                              variant="outline"
                            >
                              Move Up
                            </Button>
                            <Button
                              {...form.reorder.getButtonProps({
                                name: fields.recipeItems.name,
                                from: index,
                                to: index + 1,
                              })}
                              className="flex-1 sm:hidden"
                              disabled={isLast}
                              type="submit"
                              variant="outline"
                            >
                              Move Down
                            </Button>
                            <Button
                              {...form.remove.getButtonProps({
                                name: fields.recipeItems.name,
                                index,
                              })}
                              className="flex-1 sm:hidden"
                              type="submit"
                              variant="destructive"
                            >
                              Delete
                            </Button>
                          </div>
                        </div>
                      </FieldGroup>
                    </FieldSet>
                    <FieldSeparator className={isLast ? "" : "mb-2"} />
                  </Fragment>
                );
              })}
              <Actions>
                <Button
                  {...form.insert.getButtonProps({
                    name: fields.recipeItems.name,
                  })}
                  type="submit"
                  variant="outline"
                >
                  <PlusIcon className="size-5 text-gray-600" />
                  <span>Add</span>
                </Button>
              </Actions>
            </FieldGroup>
          </CardContent>
        </Card>
        <Actions alignment="right">
          <Button type="submit">Save</Button>
        </Actions>
      </div>
    </Form>
  );
};
