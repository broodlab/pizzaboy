import { commitSession, getSession } from "~/utils/sessions.server";
import type { Notification } from "~/utils/notifications/types";

export const storeNotificationInSession = async ({
  id,
  parameters,
  request,
}: {
  id: string;
  parameters?: Record<string, string>;
  request: Request;
}) => {
  const session = await getSession(request.headers.get("Cookie"));
  const notification: Notification = {
    id,
    parameters,
    requestId: crypto.randomUUID(),
  };

  session.flash("notification", JSON.stringify(notification));

  return commitSession(session);
};
