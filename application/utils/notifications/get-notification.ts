import type { Notification } from "~/utils/notifications/types";
import type { Session } from "react-router";

export const getNotification = async (
  session: Session,
): Promise<null | Notification> => {
  if (!session.has("id") && !session.has("requestId")) {
    return null;
  }

  return {
    id: session.get("id")!,
    requestId: session.get("requestId")!,
  };
};
