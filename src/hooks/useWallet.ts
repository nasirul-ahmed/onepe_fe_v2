import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { getBalance, getTransactions, getWalletTopuopHistory } from "@/services/wallet.services";
import type { WalletTopup } from "@/lib/interfaces/common.interface";
import type { Paginated } from "@/types/paginated";
import type { TransactionItem } from "@/types/transaction";

export function useWalletBalance() {
  return useQuery({
    queryKey: ["wallet", "balance"],
    queryFn: () => getBalance(),
    staleTime: 5000,
    meta: {
      globalLoading: false,
    },
  });
}

export function useTransactionHistory(limit = 10) {
  return useInfiniteQuery<Paginated<TransactionItem>>({
    queryKey: ["transaction-history", limit],
    queryFn: ({ pageParam = 1 }) =>
      getTransactions<Paginated<TransactionItem>>({
        page: Number(pageParam),
        limit,
      }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.morePages ? allPages.length + 1 : undefined,
    initialPageParam: 1,
  });
}

export function useWalletTopupHistory(limit = 20) {
  return useInfiniteQuery<Paginated<WalletTopup>>({
    queryKey: ["wallet-topups"],
    queryFn: ({ pageParam = 1 }) =>
      getWalletTopuopHistory<Paginated<WalletTopup>>({
        page: Number(pageParam),
        limit,
      }),
    getNextPageParam: (lastPage, allPages) =>
      lastPage.morePages ? allPages.length + 1 : undefined,
    initialPageParam: 1,
  });
}
