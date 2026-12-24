import { useEffect, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import httpClient from "@/lib/clients/httpClient";
import { getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import type { DemoOutcome, TopupStatus } from "@/lib/interfaces/common.interface";
import { triggerCashfreePayment } from "@/lib/payments-gateway/cashfree";
import { loadRazorpay, triggerRazorpayPayment } from "@/lib/payments-gateway/razorpay";
import { completeDemoPayment, getTopupStatus, getTopupStatusByOrder } from "@/services/wallet.services";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { useUserProfile } from "./useAuth";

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

/** How to ask the server about a top-up. Cashfree redirects only carry the gateway's order id. */
type TopupReference = { topupId: string } | { gatewayOrderId: string };

/**
 * How a top-up ended, for the UI.
 * - success, failed, refunded: the server said so.
 * - pending: the user finished the checkout, or we couldn't reach the server, and nothing is confirmed yet.
 * - unfinished: the checkout closed early and the server has no payment so far. One may still arrive, because a
 *   UPI app can take the money after the checkout is closed.
 * - not-started: no checkout opened, so no money can have moved.
 */
export type TopupOutcome =
  | { result: "success" | "failed" | "refunded"; amountPaise: number }
  | { result: "pending" | "unfinished"; reference: TopupReference; amountPaise?: number }
  | { result: "not-started"; reason: string };

export type TopupResult = TopupOutcome["result"];

/** Where the checkout is. Everything but idle blocks a second one. */
export type TopupPhase = "idle" | "creating" | "checkout" | "confirming";

/** The choice made in the demo checkout sheet; null when the sheet was dismissed. */
export type DemoCheckoutChoice = { outcome: DemoOutcome; delayMs?: number } | null;

/** Whether the user got to the end of the gateway's checkout. Never proof of payment. */
type CheckoutEnd = "finished" | "closed";

const POLL_INTERVAL_MS = 1500;
const FINISHED_CHECK_MS = 30_000;
/** A closed checkout usually means no payment, so don't hold the user up. The background check catches the rest. */
const CLOSED_CHECK_MS = 4_000;

const BACKGROUND_CHECK_INTERVAL_MS = 10_000;
const MAX_BACKGROUND_CHECKS = 30;

const FINAL_RESULT = {
  success: "success",
  failed: "failed",
  expired: "failed",
  refunded: "refunded",
} as const satisfies Record<Exclude<TopupStatus["status"], "pending">, TopupResult>;

const fetchStatus = (reference: TopupReference) =>
  "topupId" in reference
    ? getTopupStatus(reference.topupId)
    : getTopupStatusByOrder(reference.gatewayOrderId);

/** The outcome once the server has decided, or undefined while it is still pending. */
function toFinalOutcome(status: TopupStatus | undefined): TopupOutcome | undefined {
  if (!status || status.status === "pending") return undefined;
  return { result: FINAL_RESULT[status.status], amountPaise: status.amount };
}

/** Polls until the server decides or the time is up. Returns its last answer, if it gave any. */
async function pollStatus(
  reference: TopupReference,
  durationMs: number,
  signal: AbortSignal,
): Promise<TopupStatus | undefined> {
  const deadline = Date.now() + durationMs;
  let latest: TopupStatus | undefined;

  while (!signal.aborted) {
    try {
      latest = await fetchStatus(reference);
      if (latest.isTerminal) break;
    } catch {
      // Network blip or 5xx: keep trying until the deadline.
    }
    if (Date.now() >= deadline) break;
    await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
  }
  return latest;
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
    // Backdrop, X or Escape close the sheet without a choice.
    unsubscribe = useAppStore.subscribe((state) => {
      if (state.activeSheet !== SHEET_TYPES.DEMO_CHECKOUT) finish(null);
    });
  });
}

/**
 * Runs one wallet top-up: create the order, open the gateway's checkout, then ask the server what happened.
 * The gateway's own answer is never shown as the result; only the server knows whether money arrived.
 */
export function useWalletTopup() {
  const queryClient = useQueryClient();
  const { data: user } = useUserProfile();
  const [phase, setPhase] = useState<TopupPhase>("idle");
  const [settled, setSettled] = useState<TopupOutcome | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const abortRef = useRef<AbortController | null>(null);
  // A ref, not `phase`: two quick taps both see the old state value before a re-render.
  const inFlightRef = useRef(false);

  // Stop polling if the screen goes away mid-checkout.
  useEffect(() => () => abortRef.current?.abort(), []);

  // An undecided top-up is checked in the background, and again when the user returns from their UPI app.
  const undecided = settled && "reference" in settled ? settled.reference : null;
  const { data: laterStatus, refetch: refetchStatus } = useQuery({
    queryKey: ["topup-status", undecided],
    queryFn: () => fetchStatus(undecided!),
    enabled: !!undecided,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: ({ state }) => !state.data?.isTerminal,
    refetchOnReconnect: ({ state }) => !state.data?.isTerminal,
    refetchInterval: ({ state }) =>
      !state.data?.isTerminal && state.dataUpdateCount + state.errorUpdateCount < MAX_BACKGROUND_CHECKS
        ? BACKGROUND_CHECK_INTERVAL_MS
        : false,
  });
  const laterOutcome = undecided ? toFinalOutcome(laterStatus) : undefined;
  const outcome = laterOutcome ?? settled;

  const refreshWalletViews = () => {
    queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    queryClient.invalidateQueries({ queryKey: ["wallet-topups"] });
    queryClient.invalidateQueries({ queryKey: ["transaction-history"] });
  };

  const laterResult = laterOutcome?.result;
  useEffect(() => {
    if (laterResult) refreshWalletViews();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the late answer arrives
  }, [laterResult]);

  /** Asks the server for the result after the checkout has ended. */
  const confirm = async (
    reference: TopupReference,
    end: CheckoutEnd,
    amountPaise?: number,
  ): Promise<TopupOutcome> => {
    setPhase("confirming");
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const checkFor = end === "finished" ? FINISHED_CHECK_MS : CLOSED_CHECK_MS;
    const status = await pollStatus(reference, checkFor, controller.signal);
    refreshWalletViews();

    return (
      toFinalOutcome(status) ?? {
        // Without an answer from the server we can't say the payment didn't happen.
        result: end === "closed" && status ? "unfinished" : "pending",
        reference,
        amountPaise: status?.amount ?? amountPaise,
      }
    );
  };

  const runCheckout = async (order: TopupOrderResponse): Promise<CheckoutEnd> => {
    switch (order.gateway) {
      case "razorpay":
        return triggerRazorpayPayment({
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

      case "cashfree": {
        const result = await triggerCashfreePayment(order.paymentSessionId!);
        const gatewayStatus = result?.paymentDetails?.paymentStatus;
        const closed = !!result?.error || gatewayStatus === "CANCELLED" || gatewayStatus === "FAILED";
        return closed ? "closed" : "finished";
      }

      case "demo": {
        const choice = await chooseDemoOutcome(order.amount);
        if (!choice) return "closed";
        await completeDemoPayment(order.gatewayOrderId, choice);
        return "finished";
      }
    }
  };

  const createOrder = async (amountRupees: number): Promise<TopupOrderResponse | { reason: string }> => {
    try {
      const { data } = await httpClient.post<TopupOrderResponse>("/wallet/topup-initiate", {
        amount: amountRupees,
      });
      if (data.gateway === "razorpay" && !(await loadRazorpay())) {
        return { reason: "The payment page didn't load. Check your connection and try again." };
      }
      return data;
    } catch (error) {
      return { reason: getGeneralErrorMessage(getApiError(error)) ?? "We couldn't start this payment. Try again." };
    }
  };

  const topup = async (amountRupees: number) => {
    if (inFlightRef.current) return; // one checkout at a time (the backend stays the real guard)
    inFlightRef.current = true;
    setSettled(null);
    setPhase("creating");

    try {
      const order = await createOrder(amountRupees);
      if ("reason" in order) {
        setSettled({ result: "not-started", reason: order.reason });
        return;
      }

      setPhase("checkout");
      // If the checkout breaks, a payment may already have been made. Let the server answer.
      const end = await runCheckout(order).catch((): CheckoutEnd => "closed");
      setSettled(await confirm({ topupId: order.topupId }, end, order.amount));
    } finally {
      inFlightRef.current = false;
      setPhase("idle");
    }
  };

  /** Checks an order the gateway redirected back with (Cashfree return_url ?order_id=). */
  const confirmByOrder = async (gatewayOrderId: string) => {
    if (inFlightRef.current) return;
    inFlightRef.current = true;
    try {
      setSettled(await confirm({ gatewayOrderId }, "finished"));
    } finally {
      inFlightRef.current = false;
      setPhase("idle");
    }
  };

  /** The user asked for a check. The background checks stay silent, so the button doesn't flicker. */
  const checkAgain = async () => {
    setIsChecking(true);
    await refetchStatus();
    setIsChecking(false);
  };

  return {
    topup,
    confirmByOrder,
    phase,
    /** Null until a top-up ends. A late answer from the server replaces an undecided one. */
    outcome,
    clearOutcome: () => setSettled(null),
    checkAgain,
    isChecking,
  };
}
