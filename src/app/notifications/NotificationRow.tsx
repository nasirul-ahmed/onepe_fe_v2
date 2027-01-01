"use client";

import { IndianRupee } from "lucide-react";
import ServiceIcon from "@/components/ServiceIcon";
import { ROUTE_PATHS } from "@/config/routes";
import { useAppServices } from "@/hooks/useAppServices";
import { useNavigation } from "@/hooks/useNavigate";
import { findService } from "@/lib/appServices";
import { formatTime } from "@/lib/dates";
import { cn } from "@/lib/utils";
import { orderPath } from "@/modules/orders/orderPath";
import type { AppNotification } from "@/types/notification";

/** One notification. Recharges and bills open their status page, top-ups open History. */
export default function NotificationRow({ notification }: { notification: AppNotification }) {
  const { navigate } = useNavigation();
  const { services } = useAppServices();
  const { title, content, order, isRead, createdAt } = notification;

  const path = (order && orderPath(order.id, order.serviceType, order.serviceSlug)) ?? ROUTE_PATHS.TRANSACTIONS;
  const isRecharge = order?.serviceType === "MOBILE_RECHARGE";
  const service = findService(services, isRecharge ? "recharge" : order?.serviceSlug);

  return (
    <button
      type="button"
      onClick={() => navigate(path)}
      className={cn(
        "flex w-full cursor-pointer items-start gap-3 rounded-2xl border border-outline-variant bg-surface p-4 text-left",
        !isRead && "border-primary",
      )}
    >
      <span
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-surface-4 text-on-surface"
        aria-hidden="true"
      >
        {order ? (
          <ServiceIcon name={service?.icon ?? (isRecharge ? "smartphone" : "receipt")} size={20} />
        ) : (
          <IndianRupee size={20} />
        )}
      </span>
      <span className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="flex items-center gap-2">
          <span className="min-w-0 break-words text-sm font-semibold text-on-surface">{title}</span>
          {!isRead && (
            <span className="h-2 w-2 shrink-0 rounded-full bg-primary">
              <span className="sr-only">New</span>
            </span>
          )}
        </span>
        <span className="break-words text-sm text-on-surface-variant">{content}</span>
        <span className="text-xs font-medium text-on-surface-variant">{formatTime(createdAt)}</span>
      </span>
    </button>
  );
}
