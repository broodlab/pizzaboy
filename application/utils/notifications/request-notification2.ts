import { commitSession, getSession } from "~/utils/sessions.server";

export const requestNotification2 = async ({
  id,
  parameters,
  request,
}: {
  id: string;
  parameters?: Record<string, string>;
  request: Request;
}) => {
  const session = await getSession(request.headers.get("Cookie"));

  session.flash("id", id);
  session.flash("parameters", JSON.stringify(parameters));
  session.flash("requestId", crypto.randomUUID());

  return commitSession(session);
};
