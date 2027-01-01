export interface AppNotification {
  id: string;
  /** Matches NotificationCategory in the backend: "wallet", "recharge", "transaction"… */
  category: string;
  title: string;
  content: string;
  /** The recharge or bill it is about. */
  order: { id: string; serviceType: string; serviceSlug?: string } | null;
  isRead: boolean;
  createdAt: string;
}
