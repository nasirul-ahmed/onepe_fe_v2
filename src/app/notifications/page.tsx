import NotificationList from "./NotificationList";

// TODO(M11.3): load these from GET /notifications once the backend has it. Until then the list is honestly
// empty; never put sample payments here, users read them as real money.
export default function NotificationsPage() {
  return <NotificationList initialNotifications={[]} />;
}
