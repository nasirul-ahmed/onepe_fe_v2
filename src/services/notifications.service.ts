import httpClient from "@/lib/clients/httpClient";
import type { AppNotification } from "@/types/notification";
import type { Paginated } from "@/types/paginated";

interface UnreadCount {
  unread: number;
}

export async function getNotifications(page: number, limit: number): Promise<Paginated<AppNotification>> {
  const { data } = await httpClient.get<Paginated<AppNotification>>("/notifications", { params: { page, limit } });
  return data;
}

export async function getUnreadCount(): Promise<UnreadCount> {
  const { data } = await httpClient.get<UnreadCount>("/notifications/unread-count");
  return data;
}

/** Marks this notification and all older ones as read. Answers with what is still unread. */
export async function markNotificationsRead(upToId: string): Promise<UnreadCount> {
  const { data } = await httpClient.post<UnreadCount>("/notifications/read", { upToId });
  return data;
}
