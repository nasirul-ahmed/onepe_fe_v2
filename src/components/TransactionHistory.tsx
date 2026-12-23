"use client";

import React, { useRef, useCallback } from "react";
import { Search, Loader2, IndianRupee } from "lucide-react";
import styles from "@/styles/components/transactionHistory.module.css";
import { cn } from "@/lib/utils";
import { useTransactionHistory } from "@/hooks/useWallet";
import { TransactionItem } from "@/types/transaction";
import { usePathname } from "next/navigation";
import ErrorState from "./ErrorState";
import SkeletonList from "./SkeletonList";
import { useNavigation } from "@/hooks/useNavigate";
import HistoryListItem from "./HistoryListItem";
import TextField from "./TextField";

interface TransactionHistoryProps {
  pageTitle?: string;
  showSearchBox?: boolean;
  showFilters?: boolean;
}

const FILTERS = [
  { key: "all", label: "All" },
  { key: "completed", label: "Success" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
] as const;

const TransactionHistory: React.FC<TransactionHistoryProps> = ({
  showSearchBox = false,
  showFilters = false,
}) => {
  const pathname = usePathname();
  const isTransactionPage = pathname == "/transactions";
  const [searchTerm, setSearchTerm] = React.useState("");
  const [selectedFilter, setSelectedFilter] = React.useState("all");
  const { navigate } = useNavigation();

  const limit = isTransactionPage ? 10 : 5;
  const {
    data: transactions,
    isLoading,
    isError,
    isFetching,
    refetch,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useTransactionHistory(limit);

  // Flatten all pages into one list
  const allItems = transactions?.pages.flatMap((p) => p.items) ?? [];

  const filtered = allItems
    .filter(
      (item) =>
        selectedFilter === "all" ||
        item.status === selectedFilter ||
        (item.status === "processing" && selectedFilter === "pending"),
    )
    .filter((item) =>
      // Some entries have no description; they must still be listed when nothing is searched.
      (item.description ?? "").toLowerCase().includes(searchTerm.toLowerCase()),
    );

  // Intersection Observer — fires when sentinel div enters viewport
  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });

      if (node) observer.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  const hasDetails = (txn: TransactionItem) =>
    txn.metadata?.serviceType === "MOBILE_RECHARGE";

  const openDetails = (txn: TransactionItem) =>
    navigate(
      `/services/recharge?step=recharge-status&orderId=${txn.reference}`,
    );

  if (isLoading) {
    return (
      <div className={styles.container}>
        <SkeletonList count={8} />
      </div>
    );
  }

  if (isError && allItems.length === 0) {
    return (
      <ErrorState
        message="Couldn't load your transactions."
        onRetry={() => refetch()}
        isRetrying={isFetching}
      />
    );
  }

  return (
    <div
      className={cn(
        "flex flex-col pt-1 h-full max-h-[100%] overflow-hidden",
        isTransactionPage && "px-4 pt-3",
      )}
    >
      {/* Search + Filter — full view only */}
      {(showFilters && showSearchBox) ||
        (isTransactionPage && (
          <div className={cn(styles.header, "flex flex-col gap-4")}>
            <div className={styles.searchContainer}>
              <TextField
                type="search"
                aria-label="Search transactions"
                placeholder="Search transactions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="text-sm"
                startAdornment={<Search size={16} className="mr-4" />}
              />
            </div>

            <div className={styles.filterContainer}>
              {FILTERS.map((f) => (
                <button
                  key={f.key}
                  aria-pressed={selectedFilter === f.key}
                  onClick={() => setSelectedFilter(f.key)}
                  className={cn(
                    styles.filterButton,
                    selectedFilter === f.key
                      ? styles.filterButtonActive
                      : styles.filterButtonInactive,
                  )}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        ))}

      {/* List */}
      <div
        className={cn(
          styles.transactionsList,
          "flex-1 overflow-y-auto scrollbar-hide pb-4",
        )}
      >
        {filtered.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyStateIcon}>📊</div>
            <p className={styles.emptyStateText}>No transactions found</p>
          </div>
        ) : (
          <>
            {filtered?.map((item, index) => {
              return (
                <HistoryListItem
                  key={item.id}
                  index={index}
                  item={item}
                  fallbackIcon={<IndianRupee />}
                  onClick={hasDetails(item) ? () => openDetails(item) : undefined}
                />
              );
            })}

            {/* Sentinel — observed to trigger next page fetch */}
            {isTransactionPage && (
              <div ref={sentinelRef} className="h-4 w-full" />
            )}

            {/* Spinner while loading next page */}
            {isTransactionPage && isFetchingNextPage && (
              <div className="flex justify-center py-4">
                <Loader2 className="animate-spin text-on-surface-variant" size={20} />
              </div>
            )}

            {/* End of list */}
            {isTransactionPage && !hasNextPage && filtered.length > 0 && (
              <p className="text-center text-xs text-on-surface-variant py-4">
                {`You've reached the end`}
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default TransactionHistory;
