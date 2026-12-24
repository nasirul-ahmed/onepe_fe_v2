"use client";

import { IndianRupee } from "lucide-react";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import type { TransactionItem } from "@/types/transaction";
import HistoryListItem from "./HistoryListItem";
import ServiceIcon from "./ServiceIcon";

interface TransactionRowProps {
  transaction: TransactionItem;
  /** In a list grouped by day, the time says more than the date. */
  showTime?: boolean;
}

/** One wallet transaction. A mobile recharge opens its status page; other kinds have no page yet. */
export default function TransactionRow({ transaction, showTime }: TransactionRowProps) {
  const { navigate } = useNavigation();
  const isRecharge = transaction.metadata?.serviceType === "MOBILE_RECHARGE" && !!transaction.reference;

  const openRecharge = () => {
    const query = new URLSearchParams({ step: "recharge-status", orderId: transaction.reference ?? "" });
    navigate(`${ROUTE_PATHS.SERVICES}/recharge?${query}`);
  };

  return (
    <HistoryListItem
      item={transaction}
      icon={isRecharge ? <ServiceIcon slug="recharge" size={20} /> : <IndianRupee size={20} aria-hidden="true" />}
      showTime={showTime}
      onClick={isRecharge ? openRecharge : undefined}
    />
  );
}
