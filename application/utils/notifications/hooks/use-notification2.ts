import { useLoaderData } from "react-router";
import { z } from "zod";
import { jsonCodec } from "~/utils/json-codec";

const notificationSchema = z.object({
  id: z.string(),
  parameters: z.record(z.string(), z.string()).optional(),
  requestId: z.string(),
});

const notificationJsonCodec = jsonCodec(notificationSchema);

export const useNotification2 = (): /*null | Notification*/ null => {
  const loaderData = useLoaderData();
  console.log("n", loaderData.notification);
  return null;
  // const rawNotification = searchParams.get("n");
  //
  // return useMemo(() => {
  //   if (rawNotification === null) {
  //     return null;
  //   }
  //
  //   let notification: null | Notification = null;
  //   try {
  //     notification = notificationJsonCodec.decode(rawNotification);
  //   } catch {
  //     throw new Error(
  //       "The notification query parameter value has an invalid format.",
  //     );
  //   }
  //
  //   return notification;
  // }, [rawNotification]);
};
