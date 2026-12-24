"use client";

import { useState } from "react";
import MuiChip from "@mui/material/Chip";
import { ReceiptText, Search } from "lucide-react";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import LoadMore from "@/components/LoadMore";
import SkeletonList from "@/components/SkeletonList";
import TextField from "@/components/TextField";
import TransactionRow from "@/components/TransactionRow";
import { useTransactionHistory } from "@/hooks/useWallet";
import { groupByDay } from "@/lib/dates";
import { flattenPages } from "@/lib/pages";
import { filterTransactions, STATUS_FILTERS, type StatusFilter } from "@/lib/transactionFilters";

const PAGE_SIZE = 20;

export default function TransactionsView() {
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<StatusFilter>("all");
  const query = useTransactionHistory(PAGE_SIZE);
  const {
    data,
    isError,
    isFetching,
    isRefetching,
    isPaused, // offline: React Query waits for a connection instead of failing
    isFetchNextPageError,
    isFetchingNextPage,
    hasNextPage,
    refetch,
    fetchNextPage,
  } = query;

  if (!data) {
    return (
      <ContentLayout>
        {isError && (
          <ErrorState message="Couldn't load your transactions." onRetry={() => refetch()} isRetrying={isFetching} />
        )}
        {isPaused && <ErrorState message="You're offline. Your transactions will load once you're connected." />}
        {!isError && !isPaused && <SkeletonList count={8} />}
      </ContentLayout>
    );
  }

  const transactions = flattenPages(data);

  if (transactions.length === 0) {
    return (
      <ContentLayout>
        <EmptyState icon={ReceiptText} message="Your top-ups and recharges will appear here." />
      </ContentLayout>
    );
  }

  const isFiltering = status !== "all" || search.trim() !== "";
  const matches = filterTransactions(transactions, status, search);

  const clearFilters = () => {
    setStatus("all");
    setSearch("");
  };

  return (
    <ContentLayout>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3">
          <TextField
            type="search"
            aria-label="Search transactions"
            placeholder="Search by name or amount"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            startAdornment={<Search size={16} aria-hidden="true" />}
          />
          <div role="group" aria-label="Status" className="scrollbar-hide flex gap-2 overflow-x-auto">
            {STATUS_FILTERS.map(({ key, label }) => (
              <MuiChip
                key={key}
                component="button"
                type="button"
                label={label}
                aria-pressed={status === key}
                color={status === key ? "primary" : "default"}
                variant={status === key ? "filled" : "outlined"}
                onClick={() => setStatus(key)}
              />
            ))}
          </div>
        </div>

        {/* People check here whether a payment went through, so say when the list may be out of date. */}
        {isPaused && <ErrorState message="You're offline. These may not be your latest transactions." />}
        {isRefetching && (
          <p role="status" className="text-center text-sm text-on-surface-variant">
            Checking for new transactions...
          </p>
        )}
        {isError && !isFetchNextPageError && (
          <ErrorState
            message="Couldn't refresh. These may not be your latest transactions."
            onRetry={() => refetch()}
            isRetrying={isFetching}
          />
        )}

        {groupByDay(matches).map(({ day, items }) => (
          <section key={day} className="flex flex-col gap-2">
            <h2 className="text-sm font-semibold text-on-surface-variant">{day}</h2>
            <ul className="flex flex-col gap-2">
              {items.map((transaction) => (
                <li key={transaction.id}>
                  <TransactionRow transaction={transaction} showTime />
                </li>
              ))}
            </ul>
          </section>
        ))}

        {isFiltering && matches.length === 0 && (
          <EmptyState
            icon={ReceiptText}
            message="No transactions match."
            action={
              <Button variant="outline" size="sm" onClick={clearFilters}>
                Show all
              </Button>
            }
          />
        )}

        {/* The API can't search, so filters only see what is loaded. Say so, and let the user go further back. */}
        {isFiltering && hasNextPage ? (
          <div role="status" className="flex flex-col items-center gap-2 text-center text-sm text-on-surface-variant">
            <p>{`Searched your latest ${transactions.length} transactions.`}</p>
            {isFetchNextPageError && <p className="text-error">{"Couldn't load more. Try again."}</p>}
            <Button variant="outline" size="sm" onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
              {isFetchingNextPage ? "Searching..." : "Search older ones"}
            </Button>
          </div>
        ) : (
          !(isFiltering && matches.length === 0) && <LoadMore query={query} />
        )}
      </div>
    </ContentLayout>
  );
}
