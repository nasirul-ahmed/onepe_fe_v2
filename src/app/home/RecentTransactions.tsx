"use client";

import { ReceiptText } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SkeletonList from "@/components/SkeletonList";
import TransactionRow from "@/components/TransactionRow";
import { useTransactionHistory } from "@/hooks/useWallet";

const RECENT_COUNT = 5;

/** The latest transactions on Home. The Transactions page has the full list. */
export default function RecentTransactions() {
  const { data, isError, isFetching, refetch } = useTransactionHistory(RECENT_COUNT);

  if (!data) {
    return isError ? (
      <ErrorState message="Couldn't load your transactions." onRetry={() => refetch()} isRetrying={isFetching} />
    ) : (
      <SkeletonList count={RECENT_COUNT} />
    );
  }

  const transactions = data.pages[0].items.slice(0, RECENT_COUNT);

  if (transactions.length === 0) {
    return <EmptyState icon={ReceiptText} message="Your top-ups and recharges will appear here." />;
  }

  return (
    <ul className="flex flex-col gap-2">
      {transactions.map((transaction) => (
        <li key={transaction.id}>
          <TransactionRow transaction={transaction} />
        </li>
      ))}
    </ul>
  );
}
