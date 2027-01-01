"use client";

import { IndianRupee, ReceiptText } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import HistoryListItem from "@/components/HistoryListItem";
import LoadMore from "@/components/LoadMore";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import { useWalletTopupHistory } from "@/hooks/useWallet";
import { flattenPages } from "@/lib/pages";

const PAGE_SIZE = 20;

export default function TopupHistory() {
  const query = useWalletTopupHistory(PAGE_SIZE);
  const { data, isLoading, isError, isFetching, isFetchNextPageError, refetch } = query;
  const items = data ? flattenPages(data) : [];

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Wallet History" />

      {isLoading && <SkeletonList count={4} />}

      {isError && !isFetchNextPageError && (
        <ErrorState message="Couldn't load your wallet history." onRetry={() => refetch()} isRetrying={isFetching} />
      )}

      {data && items.length === 0 && <EmptyState icon={ReceiptText} message="Your top-ups will appear here." />}

      {items.length > 0 && (
        <>
          <ul className="flex flex-col gap-2">
            {items.map((item) => (
              <li key={item.id}>
                {/* Every top-up is a credit; the row decides from its status whether money came in. */}
                <HistoryListItem
                  item={{ ...item, title: "Wallet top-up", type: "credit" }}
                  icon={<IndianRupee size={20} aria-hidden="true" />}
                />
              </li>
            ))}
          </ul>
          <LoadMore query={query} />
        </>
      )}
    </section>
  );
}
