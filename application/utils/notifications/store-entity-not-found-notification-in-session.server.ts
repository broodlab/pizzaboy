import { storeNotificationInSession } from "~/utils/notifications/store-notification-in-session.server";
import type { Entity } from "~/types/entities";

export const storeEntityNotFoundNotificationInSession = ({
  entity,
  request,
}: {
  entity: Entity;
  request: Request;
}) =>
  storeNotificationInSession({
    id: "entityNotFound",
    parameters: {
      entity,
    },
    request,
  });
