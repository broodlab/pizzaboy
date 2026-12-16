import { type FC, useEffect, useRef } from "react";
import { useScripting } from "~/hooks/use-scripting";
import { useAlertVisibility } from "~/utils/notifications/hooks/use-alert-visibility";
import { useNotificationFactories } from "~/utils/notifications/hooks/use-notification-factories";
import type { Notification } from "~/utils/notifications/types";
import { useNotification2 } from "~/utils/notifications/hooks/use-notification2";

export const Notifications2: FC = () => {
  const notification = useNotification2();

  if (notification === null) {
    return null;
  }

  return <NotificationRenderer notification={notification} />;
};

const NotificationRenderer: FC<{ notification: Notification }> = ({
  notification,
}) => {
  const isScripting = useScripting();
  const [alertId, alertVisible] = useAlertVisibility();
  const displayAlert =
    (!isScripting && !alertVisible) || (isScripting && alertVisible);
  const displayToast = !displayAlert;
  const lastNotificationRequestIdRef = useRef<null | string>(null);
  const [alertFactory, toastFactory] = useNotificationFactories(notification);

  useEffect(() => {
    if (
      displayToast &&
      lastNotificationRequestIdRef.current !== notification.requestId
    ) {
      lastNotificationRequestIdRef.current = notification.requestId;
      toastFactory();
    }
  }, [displayToast, notification.requestId, toastFactory]);

  if (displayAlert) {
    return (
      <div className="deferredVisibility" id={alertId}>
        {alertFactory()}
      </div>
    );
  }

  return null;
};
