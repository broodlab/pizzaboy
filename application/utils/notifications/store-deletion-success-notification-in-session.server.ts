import { storeNotificationInSession } from "~/utils/notifications/store-notification-in-session.server";
import type { Entity } from "~/types/entities";

export const storeDeletionSuccessNotificationInSession = ({
  entity,
  name,
  request,
}: {
  entity: Entity;
  name: string;
  request: Request;
}) =>
  storeNotificationInSession({
    id: "deletionSuccess",
    parameters: {
      entity,
      name,
    },
    request,
  });
