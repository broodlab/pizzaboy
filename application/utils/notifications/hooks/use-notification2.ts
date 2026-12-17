import { useLoaderData } from "react-router";
import { z } from "zod";
import { jsonCodec } from "~/utils/json-codec";
import type {
  Notification,
  RawNotification,
} from "~/utils/notifications/types";
import { useMemo } from "react";

const notificationSchema = z.object({
  id: z.string(),
  parameters: z.record(z.string(), z.string()).optional(),
  requestId: z.string(),
});

const notificationJsonCodec = jsonCodec(notificationSchema);

export const useNotification2 = (): null | Notification => {
  const { rawNotification } = useLoaderData<RawNotification>();

  return useMemo(() => {
    if (rawNotification === undefined) {
      return null;
    }

    let notification: null | Notification = null;
    try {
      notification = notificationJsonCodec.decode(rawNotification);
    } catch {
      throw new Error(
        "The notification query parameter value has an invalid format.",
      );
    }

    return notification;
  }, [rawNotification]);
};
