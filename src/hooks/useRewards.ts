import { useCallback, useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { claimInvite, getInvites, getRewards, scratchCard } from "@/services/rewards.service";
import { useAuthStore } from "@/store/auth-store";
import { useRefreshWallet } from "./useWallet";

const REWARDS_KEY = ["rewards"];
const INVITES_KEY = ["invites"];
const NEW_CARD_INTERVAL_MS = 3000;

export function useRewards() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({ queryKey: REWARDS_KEY, queryFn: getRewards, enabled: isAuthenticated });
}

/** Asks again after a payment: a new card arrives a moment after the payment succeeds. */
export function useNewCards(checkForMs: number) {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const [checkUntil] = useState(() => Date.now() + checkForMs);
  return useQuery({
    queryKey: REWARDS_KEY,
    queryFn: getRewards,
    enabled: isAuthenticated,
    refetchOnMount: "always",
    refetchInterval: ({ state }) => (state.data?.toScratch || Date.now() > checkUntil ? false : NEW_CARD_INTERVAL_MS),
  });
}

/** For the scratch card dialog. The page behind it is refreshed on closing, so it doesn't give the prize away. */
export function useScratchCard() {
  const queryClient = useQueryClient();
  const refreshWallet = useRefreshWallet();
  const isOpen = useRef(true);

  const refreshPage = useCallback(() => {
    queryClient.invalidateQueries({ queryKey: REWARDS_KEY });
    refreshWallet();
  }, [queryClient, refreshWallet]);

  useEffect(() => {
    isOpen.current = true;
    return () => {
      isOpen.current = false;
      refreshPage();
    };
  }, [refreshPage]);

  return useMutation({
    mutationFn: scratchCard,
    networkMode: "always",
    onSuccess: () => {
      if (!isOpen.current) refreshPage(); // closed before the answer came
    },
  });
}

export function useInvites() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  return useQuery({ queryKey: INVITES_KEY, queryFn: getInvites, enabled: isAuthenticated });
}

export function useClaimInvite() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: claimInvite,
    networkMode: "always",
    onSuccess: () => queryClient.invalidateQueries({ queryKey: INVITES_KEY }),
  });
}
