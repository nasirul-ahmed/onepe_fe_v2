"use client";

import { Bell } from "lucide-react";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import ErrorState from "@/components/ErrorState";
import LoadMore from "@/components/LoadMore";
import MessagePage from "@/components/MessagePage";
import SkeletonList from "@/components/SkeletonList";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useMarkSeen, useNotifications } from "@/hooks/useNotifications";
import { groupByDay } from "@/lib/dates";
import { flattenPages } from "@/lib/pages";
import NotificationRow from "./NotificationRow";

export default function NotificationsView() {
  const { navigate } = useNavigation();
  const query = useNotifications();
  const { data, isError, isFetching, isPaused, isFetchNextPageError, refetch } = query;

  const notifications = data ? flattenPages(data) : [];
  useMarkSeen(notifications.find(({ isRead }) => !isRead)?.id);

  if (!data) {
    return (
      <ContentLayout>
        {isError && (
          <ErrorState message="Couldn't load your notifications." onRetry={() => refetch()} isRetrying={isFetching} />
        )}
        {isPaused && <ErrorState message="You're offline. Your notifications will load once you're connected." />}
        {!isError && !isPaused && <SkeletonList count={6} />}
      </ContentLayout>
    );
  }

  if (notifications.length === 0) {
    return (
      <MessagePage
        icon={Bell}
        title="No notifications"
        message="We'll tell you here how your recharges, bills and top-ups went."
        action={
          <>
            <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}>
              Open History
            </Button>
            <Button className="text-primary" onClick={() => navigate(ROUTE_PATHS.MANAGE_NOTIFICATIONS)}>
              Notification settings
            </Button>
          </>
        }
      />
    );
  }

  return (
    <ContentLayout>
      <div className="flex flex-col gap-4">
        {isPaused && <ErrorState message="You're offline. These may not be your latest notifications." />}
        {isError && !isFetchNextPageError && (
          <ErrorState
            message="Couldn't refresh. These may not be your latest notifications."
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        )}

        {groupByDay(notifications).map(({ day, items }) => (
          <section key={day} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-on-surface-variant">{day}</h2>
            <ul className="flex flex-col gap-2">
              {items.map((notification) => (
                <li key={notification.id}>
                  <NotificationRow notification={notification} />
                </li>
              ))}
            </ul>
          </section>
        ))}

        <LoadMore query={query} />
      </div>
    </ContentLayout>
  );
}
