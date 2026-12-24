"use client";

import { useCallback, useRef } from "react";
import { IndianRupee, Loader2, ReceiptText } from "lucide-react";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import HistoryListItem from "@/components/HistoryListItem";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import { useWalletTopupHistory } from "@/hooks/useWallet";

const PAGE_SIZE = 20;

export default function TopupHistory() {
  const { data, isLoading, isError, isFetching, refetch, isFetchingNextPage, hasNextPage, fetchNextPage } =
    useWalletTopupHistory(PAGE_SIZE);
  const items = data?.pages.flatMap((page) => page.items) ?? [];

  // Loads the next page when the end of the list scrolls into view.
  const observer = useRef<IntersectionObserver | null>(null);
  const endOfListRef = useCallback(
    (node: HTMLDivElement | null) => {
      observer.current?.disconnect();
      if (!node || isFetchingNextPage || !hasNextPage) return;
      observer.current = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      });
      observer.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  return (
    <section className="flex flex-col gap-3">
      <SectionHeader title="Wallet History" />

      <div className="flex flex-col gap-2">
        {isLoading && <SkeletonList count={4} />}

        {isError && (
          <ErrorState
            message="Couldn't load your wallet history."
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        )}

        {data && items.length === 0 && <EmptyState icon={ReceiptText} message="Your top-ups will appear here." />}

        {items.map((item) => (
          // Every top-up is a credit; the row decides from its status whether money came in.
          <HistoryListItem key={item.id} item={{ ...item, type: "credit" }} fallbackIcon={<IndianRupee />} />
        ))}

        <div ref={endOfListRef} className="h-4 w-full" />

        {isFetchingNextPage && (
          <div role="status" aria-label="Loading more" className="flex justify-center py-4">
            <Loader2 className="animate-spin text-on-surface-variant" size={20} aria-hidden="true" />
          </div>
        )}

        {!hasNextPage && items.length > 0 && (
          <p className="pb-4 text-center text-xs text-on-surface-variant">{"You've reached the end"}</p>
        )}
      </div>
    </section>
  );
}
