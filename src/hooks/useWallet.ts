import { triggerCashfreePayment } from "@/lib/payments-gateway/cashfree";
import httpClient from "@/lib/clients/httpClient";
import {
  completeDemoPayment,
  getBalance,
  getTopupStatus,
  getTopupStatusByOrder,
  getTransactions,
  getWalletTopuopHistory,
} from "@/services/wallet.services";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { useEffect, useRef, useState } from "react";
import {
  useQuery,
  useQueryClient,
  useInfiniteQuery,
} from "@tanstack/react-query";
import { useUserProfile } from "./useAuth";
import {
  loadRazorpay,
  triggerRazorpayPayment,
} from "@/lib/payments-gateway/razorpay";
import { Paginated } from "@/types/paginated";
import { TransactionItem } from "@/types/transaction";
import { DemoOutcome, TopupStatus, WalletTopup } from "@/lib/interfaces/common.interface";

interface TopupOrderResponse {
  gateway: "razorpay" | "cashfree" | "demo";
  topupId: string;
  gatewayOrderId: string;
  /** PAISE. */
  amount: number;
  currency: string;
  // Razorpay
  key?: string;
  // Cashfree
  paymentSessionId?: string;
}

/** What the checkout ends in. Only "success" means the server confirmed the money. */
export type TopupResult = "success" | "failed" | "cancelled" | "pending" | "refunded";

/** Where the checkout is, for the UI: the button stays disabled for everything but idle. */
export type TopupPhase = "idle" | "creating" | "checkout" | "confirming";

/** The choice made in the demo checkout sheet; null when the sheet was dismissed. */
export type DemoCheckoutChoice = { outcome: DemoOutcome; delayMs?: number } | null;

interface UseWalletTopupResult {
  /** Resolves null when ignored because a checkout is already running. */
  topup: (amount: number) => Promise<TopupResult | null>;
  /** Re-checks an order the gateway redirected back with (Cashfree return_url ?order_id=). */
  confirmByOrder: (gatewayOrderId: string) => Promise<TopupResult>;
  phase: TopupPhase;
  isBusy: boolean;
}

const POLL_INTERVAL_MS = 1500;
const POLL_TIMEOUT_MS = 30_000;

const RESULT_BY_STATUS: Record<TopupStatus["status"], TopupResult> = {
  pending: "pending",
  success: "success",
  failed: "failed",
  expired: "failed",
  refunded: "refunded",
};

/**
 * Polls the server until the top-up is terminal or the timeout passes. Transient request errors are retried;
 * on timeout the result is "pending" — the webhook may still arrive, and the balance updates when it does.
 */
async function waitForServerVerdict(
  fetchStatus: () => Promise<TopupStatus>,
  signal: AbortSignal,
): Promise<TopupResult> {
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  while (!signal.aborted) {
    try {
      const status = await fetchStatus();
      if (status.isTerminal) return RESULT_BY_STATUS[status.status];
    } catch {
      // network blip or 5xx: keep polling until the deadline
    }
    if (Date.now() >= deadline) break;
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  return "pending";
}

/** Opens the demo checkout sheet and resolves with the choice, or null if the sheet is closed without one. */
function chooseDemoOutcome(amountPaise: number): Promise<DemoCheckoutChoice> {
  return new Promise((resolve) => {
    const { openSheet, closeSheet } = useAppStore.getState();
    let settled = false;
    let unsubscribe = () => {};
    const finish = (choice: DemoCheckoutChoice) => {
      if (settled) return;
      settled = true;
      unsubscribe();
      resolve(choice);
    };

    openSheet(SHEET_TYPES.DEMO_CHECKOUT, {
      amountPaise,
      onChoose: (choice: DemoCheckoutChoice) => {
        finish(choice);
        closeSheet();
      },
    });
    // Backdrop, X or Escape close the sheet without a choice: that is a cancelled payment.
    unsubscribe = useAppStore.subscribe((state) => {
      if (state.activeSheet !== SHEET_TYPES.DEMO_CHECKOUT) finish(null);
    });
  });
}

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

export function useWalletTopup(): UseWalletTopupResult {
  const queryClient = useQueryClient();
  const { data: user } = useUserProfile();
  const [phase, setPhase] = useState<TopupPhase>("idle");
  const abortRef = useRef<AbortController | null>(null);
  // A ref, not `phase`: two quick taps both see the old state value before a re-render.
  const inFlightRef = useRef(false);

  // Stop polling if the screen goes away mid-checkout.
  useEffect(() => () => abortRef.current?.abort(), []);

  const refreshWalletViews = () => {
    queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    queryClient.invalidateQueries({ queryKey: ["wallet-topups"] });
    queryClient.invalidateQueries({ queryKey: ["transaction-history"] });
  };

  const confirm = async (fetchStatus: () => Promise<TopupStatus>): Promise<TopupResult> => {
    setPhase("confirming");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    const result = await waitForServerVerdict(fetchStatus, controller.signal);
    refreshWalletViews();
    return result;
  };

  /** Runs the gateway's checkout. Returns a result only when the gateway itself ended it (cancel/fail). */
  const runCheckout = async (order: TopupOrderResponse): Promise<TopupResult | undefined> => {
    setPhase("checkout");

    if (order.gateway === "razorpay") {
      const loaded = await loadRazorpay();
      if (!loaded) throw new Error("Razorpay SDK failed to load");
      await triggerRazorpayPayment({
        key: order.key!,
        amount: order.amount,
        currency: order.currency,
        orderId: order.gatewayOrderId, // the backend returns gatewayOrderId, not orderId
        prefill: {
          name: `${user?.firstName ?? ""} ${user?.lastName ?? ""}`.trim(),
          email: user?.email,
          contact: user?.phone,
        },
      });
      return undefined;
    }

    if (order.gateway === "cashfree") {
      const result = await triggerCashfreePayment(order.paymentSessionId!);
      const gatewayStatus = result?.paymentDetails?.paymentStatus;
      if (gatewayStatus === "CANCELLED") return "cancelled";
      if (gatewayStatus === "FAILED") return "failed";
      return undefined; // SUCCESS or PENDING: only the server's webhook-confirmed status counts
    }

    if (order.gateway === "demo") {
      const choice = await chooseDemoOutcome(order.amount);
      if (!choice) return "cancelled";
      await completeDemoPayment(order.gatewayOrderId, choice);
      return undefined;
    }

    throw new Error(`Unsupported gateway: ${order.gateway}`);
  };

  const topup = async (amount: number): Promise<TopupResult | null> => {
    if (inFlightRef.current) return null; // one checkout at a time (the backend stays the real guard)
    inFlightRef.current = true;
    try {
      setPhase("creating");
      // A rejected order (4xx/5xx) is a failed top-up, not an unhandled error.
      const { data: order } = await httpClient.post<TopupOrderResponse>("/wallet/topup-initiate", { amount });

      const endedByGateway = await runCheckout(order);
      if (endedByGateway) return endedByGateway;

      return await confirm(() => getTopupStatus(order.topupId));
    } catch (err: unknown) {
      if (err instanceof Error && err.message === "Payment cancelled") return "cancelled";
      return "failed";
    } finally {
      inFlightRef.current = false;
      setPhase("idle");
    }
  };

  const confirmByOrder = async (gatewayOrderId: string): Promise<TopupResult> => {
    try {
      return await confirm(() => getTopupStatusByOrder(gatewayOrderId));
    } finally {
      setPhase("idle");
    }
  };

  return { topup, confirmByOrder, phase, isBusy: phase !== "idle" };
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
