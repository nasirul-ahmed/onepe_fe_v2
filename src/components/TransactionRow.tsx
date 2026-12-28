"use client";

import { Gift, IndianRupee } from "lucide-react";
import { ROUTE_PATHS } from "@/config/routes";
import { useAppServices } from "@/hooks/useAppServices";
import { useNavigation } from "@/hooks/useNavigate";
import { findService } from "@/lib/appServices";
import { billSteps } from "@/modules/bills/steps";
import { RECHARGE_STEPS } from "@/modules/recharge/steps";
import type { TransactionItem } from "@/types/transaction";
import HistoryListItem from "./HistoryListItem";
import ServiceIcon from "./ServiceIcon";

/** Where more about a transaction is shown. Top-ups have no page. */
function getDetailsPath({ provider, reference, metadata }: TransactionItem): string | undefined {
  if (provider === "REWARD") return metadata?.trigger === "INVITE" ? ROUTE_PATHS.INVITE : ROUTE_PATHS.REWARDS;
  if (!reference) return undefined;
  if (metadata?.serviceType === "MOBILE_RECHARGE") return RECHARGE_STEPS.status(reference);
  if (typeof metadata?.serviceSlug === "string") return billSteps(metadata.serviceSlug).status(reference);
}

interface TransactionRowProps {
  transaction: TransactionItem;
  /** In a list grouped by day, the time says more than the date. */
  showTime?: boolean;
}

/** One wallet transaction. Recharges and bill payments open their status page. */
export default function TransactionRow({ transaction, showTime }: TransactionRowProps) {
  const { navigate } = useNavigation();
  const { services } = useAppServices();
  const { provider, metadata } = transaction;
  const path = getDetailsPath(transaction);

  const isRecharge = metadata?.serviceType === "MOBILE_RECHARGE";
  const service = findService(services, isRecharge ? "recharge" : (metadata?.serviceSlug as string | undefined));
  const isOrder = !!metadata?.serviceType;

  const icon = isOrder ? (
    <ServiceIcon name={service?.icon ?? (isRecharge ? "smartphone" : "receipt")} size={20} />
  ) : provider === "REWARD" ? (
    <Gift size={20} aria-hidden="true" />
  ) : (
    <IndianRupee size={20} aria-hidden="true" />
  );

  return (
    <HistoryListItem
      item={transaction}
      icon={icon}
      showTime={showTime}
      onClick={path ? () => navigate(path) : undefined}
    />
  );
}
