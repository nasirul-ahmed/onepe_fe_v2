import { useCallback } from "react";
import { useInfiniteQuery, useQuery, useQueryClient } from "@tanstack/react-query";
import { getBalance, getTransactions, getWalletTopuopHistory } from "@/services/wallet.services";
import type { WalletBalance, WalletTopup } from "@/lib/interfaces/common.interface";
import type { Paginated } from "@/types/paginated";
import type { TransactionItem } from "@/types/transaction";
import { useAuthStore } from "@/store/auth-store";

/** Marks everything that shows wallet money as out of date. Call it after money moved, or may have moved. */
export function useRefreshWallet() {
  const queryClient = useQueryClient();
  return useCallback(() => {
    queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    queryClient.invalidateQueries({ queryKey: ["wallet-topups"] });
    queryClient.invalidateQueries({ queryKey: ["transaction-history"] });
  }, [queryClient]);
}

export function useWalletBalance() {
  // Home is open to signed-out visitors, who have no balance to ask for.
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery<WalletBalance>({
    queryKey: ["wallet", "balance"],
    queryFn: getBalance,
    staleTime: 5000,
    enabled: isAuthenticated,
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
