import { useEffect } from "react";
import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getNotifications, getUnreadCount, markNotificationsRead } from "@/services/notifications.service";
import { useAuthStore } from "@/store/auth-store";

const LIST_KEY = ["notifications", "list"];
const UNREAD_KEY = ["notifications", "unread"];
const PAGE_SIZE = 20;

/** For the dot on the bell. Asked again whenever the bell comes back on screen, for example after a payment. */
export function useUnreadCount(): number {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data } = useQuery({
    queryKey: UNREAD_KEY,
    queryFn: getUnreadCount,
    enabled: isAuthenticated,
    refetchOnMount: "always",
  });
  return data?.unread ?? 0;
}

export function useNotifications() {
  return useInfiniteQuery({
    queryKey: LIST_KEY,
    queryFn: ({ pageParam }) => getNotifications(pageParam, PAGE_SIZE),
    getNextPageParam: (lastPage, allPages) => (lastPage.morePages ? allPages.length + 1 : undefined),
    initialPageParam: 1,
    refetchOnMount: "always",
  });
}

/**
 * Tells the server what the user has seen, up to the newest one on screen. The list is not loaded again, so new ones
 * stay marked as new until the next visit. If it fails, the dot stays and the next visit tries again.
 */
export function useMarkSeen(newestUnreadId: string | undefined) {
  const queryClient = useQueryClient();
  const { mutate } = useMutation({
    mutationFn: markNotificationsRead,
    onSuccess: (count) => queryClient.setQueryData(UNREAD_KEY, count),
  });

  useEffect(() => {
    if (newestUnreadId) mutate(newestUnreadId);
  }, [newestUnreadId, mutate]);
}
