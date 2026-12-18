import { storeNotificationInSession } from "~/utils/notifications/store-notification-in-session.server";
import type { Entity } from "~/types/entities";

export const storeCreationSuccessNotificationInSession = ({
  editionPath,
  entity,
  name,
  request,
}: {
  editionPath: string;
  entity: Entity;
  name: string;
  request: Request;
}) =>
  storeNotificationInSession({
    id: "creationSuccess",
    parameters: {
      editionPath,
      entity,
      name,
    },
    request,
  });
