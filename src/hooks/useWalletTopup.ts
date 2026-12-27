import { useEffect, useRef, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import httpClient from "@/lib/clients/httpClient";
import { type ApiError, getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import type { DemoOutcome, TopupStatus } from "@/lib/interfaces/common.interface";
import { createRequestId } from "@/lib/requestId";
import { triggerCashfreePayment } from "@/lib/payments-gateway/cashfree";
import { loadRazorpay, triggerRazorpayPayment } from "@/lib/payments-gateway/razorpay";
import { completeDemoPayment, getTopupStatus, getTopupStatusByOrder } from "@/services/wallet.services";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { type CheckoutEnd, type OpenTopup, type TopupReference, useOpenTopupStore } from "@/store/open-topup-store";
import { useUserProfile } from "./useAuth";
import { useRefreshWallet } from "./useWallet";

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

/**
 * How a top-up ended, for the UI.
 * - success, refunded: the server said so, and it is final.
 * - failed: the server said so, but the gateway lets people retry inside one order, so a success can still follow.
 * - pending: the user finished the checkout, or we couldn't reach the server, and nothing is confirmed yet.
 * - unfinished: the checkout closed early and the server has no payment so far. One may still arrive, because a
 *   UPI app can take the money after the checkout is closed.
 * - not-started: no checkout opened, so no money can have moved.
 */
export type TopupOutcome =
  | { result: "success" | "refunded"; amountPaise: number }
  | { result: "failed" | "pending" | "unfinished"; reference: TopupReference; amountPaise?: number }
  | { result: "not-started"; reason: string };

export type TopupResult = TopupOutcome["result"];

/** Where the checkout is. Everything but idle blocks a second one. */
export type TopupPhase = "idle" | "creating" | "checkout" | "confirming";

/** The choice made in the demo checkout sheet; null when the sheet was dismissed. */
export type DemoCheckoutChoice = { outcome: DemoOutcome; delayMs?: number } | null;

const POLL_INTERVAL_MS = 1500;
const FINISHED_CHECK_MS = 30_000;
/** A closed checkout usually means no payment, so don't hold the user up. The background check catches the rest. */
const CLOSED_CHECK_MS = 4_000;
/** How long a success may still follow a failed attempt when the checkout didn't say how it ended. */
const FAILED_GRACE_MS = 10_000;

const BACKGROUND_CHECK_INTERVAL_MS = 10_000;
const BACKGROUND_CHECK_MS = 5 * 60_000;

const NOT_FOUND = 404;
const BAD_GATEWAY = 502;

/** The server answered that this top-up will never be paid. Without a clear answer it may still be open there. */
const isRefusedForGood = ({ status }: ApiError) => status === BAD_GATEWAY || (status !== undefined && status < 500);

const fetchStatus = (reference: TopupReference) =>
  reference.topupId
    ? getTopupStatus(reference.topupId)
    : getTopupStatusByOrder(reference.gatewayOrderId);

/** False once the server's answer is final. Its own `isTerminal` also covers "failed", which can still turn into success. */
const canStillChange = (status: TopupStatus | undefined) =>
  !status || status.status === "pending" || status.status === "failed";

/**
 * What the server's status means for the user, or undefined while it decides nothing.
 * After a checkout that reported a payment, or never reported back, "failed" may be an earlier attempt: the news of
 * the paid one can still be on its way.
 */
function toOutcome(
  status: TopupStatus | undefined,
  { reference, end }: Pick<OpenTopup, "reference" | "end">,
): TopupOutcome | undefined {
  if (!status || status.status === "pending") return undefined;
  if (status.status === "success" || status.status === "refunded") {
    return { result: status.status, amountPaise: status.amount };
  }
  if (status.status === "failed" && (end === "paid" || !end)) return undefined;
  return { result: "failed", reference, amountPaise: status.amount };
}

/** Polls until the server decides, the time is up or the screen is gone. Returns its last answer, if it gave any. */
async function pollStatus(
  topup: OpenTopup,
  durationMs: number,
  isMounted: () => boolean,
): Promise<TopupStatus | undefined> {
  const deadline = Date.now() + durationMs;
  const acceptFailedFrom = topup.end === "finished" ? Date.now() + FAILED_GRACE_MS : 0;
  let latest: TopupStatus | undefined;

  while (isMounted()) {
    try {
      latest = await fetchStatus(topup.reference);
      const isTooEarly = latest.status === "failed" && Date.now() < acceptFailedFrom;
      if (toOutcome(latest, topup) && !isTooEarly) break;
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
  const refreshWallet = useRefreshWallet();
  const { startTopup, updateTopup, endTopup } = useOpenTopupStore.getState(); // actions, which never change
  const { data: user } = useUserProfile();
  const [phase, setPhase] = useState<TopupPhase>("idle");
  const [settled, setSettled] = useState<{ outcome: TopupOutcome; end?: CheckoutEnd } | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  const isMountedRef = useRef(false);
  const checkUntilRef = useRef(0);
  // A ref, not `phase`: two quick taps both see the old state value before a re-render.
  const inFlightRef = useRef(false);
  /** The top-up asked for whose checkout hasn't opened. A retry sends the same id and gets the same order back. */
  const unopenedRef = useRef<{ clientRequestId: string; amountRupees: number } | null>(null);

  // Polling stops when the screen goes away. The open top-up is picked up again on the next visit.
  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // An undecided top-up is checked in the background, and again when the user returns from their UPI app.
  const undecided = settled && "reference" in settled.outcome ? settled.outcome.reference : null;
  const { data: laterStatus, refetch: refetchStatus } = useQuery({
    queryKey: ["topup-status", undecided],
    queryFn: () => fetchStatus(undecided!),
    enabled: !!undecided,
    staleTime: 0,
    gcTime: 0,
    retry: false,
    refetchOnWindowFocus: ({ state }) => canStillChange(state.data),
    refetchOnReconnect: ({ state }) => canStillChange(state.data),
    refetchInterval: ({ state }) =>
      canStillChange(state.data) && Date.now() < checkUntilRef.current ? BACKGROUND_CHECK_INTERVAL_MS : false,
  });
  const laterOutcome = undecided ? toOutcome(laterStatus, { reference: undecided, end: settled?.end }) : undefined;
  const outcome = laterOutcome ?? settled?.outcome ?? null;

  const laterResult = laterOutcome?.result;
  useEffect(() => {
    if (!laterResult || !undecided) return;
    endTopup(undecided);
    refreshWallet();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, when the late answer arrives
  }, [laterResult]);

  /** Asks the server for the result after the checkout has ended, and shows it. */
  const confirm = async (topup: OpenTopup, checkForMs: number) => {
    updateTopup(topup);
    setPhase("confirming");
    const status = await pollStatus(topup, checkForMs, () => isMountedRef.current);
    refreshWallet();
    if (!isMountedRef.current) return; // still open: the next visit asks again

    const outcome: TopupOutcome = toOutcome(status, topup) ?? {
      // Without an answer from the server we can't say the payment didn't happen.
      result: topup.end === "closed" && status ? "unfinished" : "pending",
      reference: topup.reference,
      amountPaise: status?.amount ?? topup.amountPaise,
    };
    // The other results let the user pay again, so there is nothing to come back to.
    if (outcome.result !== "pending") endTopup(topup.reference);
    checkUntilRef.current = Date.now() + BACKGROUND_CHECK_MS;
    setSettled({ outcome, end: topup.end });
  };

  /** Runs one thing at a time: a checkout, or the check of an earlier one. */
  const runExclusive = async (task: () => Promise<void>) => {
    if (inFlightRef.current) return; // the backend stays the real guard
    inFlightRef.current = true;
    try {
      await task();
    } finally {
      inFlightRef.current = false;
      setPhase("idle");
    }
  };

  const runCheckout = async (order: TopupOrderResponse): Promise<CheckoutEnd> => {
    switch (order.gateway) {
      case "razorpay": {
        const end = await triggerRazorpayPayment({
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
        return end === "finished" ? "paid" : "closed"; // Razorpay only finishes after a payment
      }

      case "cashfree": {
        const result = await triggerCashfreePayment(order.paymentSessionId!);
        const gatewayStatus = result?.paymentDetails?.paymentStatus;
        if (result?.error || gatewayStatus === "CANCELLED" || gatewayStatus === "FAILED") return "closed";
        return gatewayStatus === "SUCCESS" ? "paid" : "finished";
      }

      case "demo": {
        const choice = await chooseDemoOutcome(order.amount);
        if (!choice) return "closed";
        await completeDemoPayment(order.gatewayOrderId, choice);
        return choice.outcome === "failed" ? "closed" : "finished";
      }
    }
  };

  const createOrder = async (amountRupees: number): Promise<TopupOrderResponse | { reason: string }> => {
    if (unopenedRef.current?.amountRupees !== amountRupees) {
      unopenedRef.current = { clientRequestId: createRequestId(), amountRupees };
    }
    try {
      const { data } = await httpClient.post<TopupOrderResponse>("/wallet/topup-initiate", {
        amount: amountRupees,
        clientRequestId: unopenedRef.current.clientRequestId,
      });
      if (data.gateway === "razorpay" && !(await loadRazorpay())) {
        return { reason: "The payment page didn't load. Check your connection and try again." };
      }
      unopenedRef.current = null;
      return data;
    } catch (error) {
      const apiError = getApiError(error);
      if (isRefusedForGood(apiError)) unopenedRef.current = null;
      return { reason: getGeneralErrorMessage(apiError) ?? "We couldn't start this payment. Try again." };
    }
  };

  const topup = (amountRupees: number) =>
    runExclusive(async () => {
      setSettled(null);
      setPhase("creating");
      const order = await createOrder(amountRupees);
      if ("reason" in order) {
        setSettled({ outcome: { result: "not-started", reason: order.reason } });
        return;
      }

      const openTopup: OpenTopup = { 
        reference: { gatewayOrderId: order.gatewayOrderId, topupId: order.topupId },
        amountPaise: order.amount,
      };
      startTopup(openTopup);
      setPhase("checkout");
      // If the checkout breaks, a payment may already have been made. Let the server answer.
      const end = await runCheckout(order).catch((): CheckoutEnd => "closed");
      await confirm({ ...openTopup, end }, end === "closed" ? CLOSED_CHECK_MS : FINISHED_CHECK_MS);
    });

  /** Checks an order the gateway redirected back with (Cashfree return_url ?order_id=). */
  const confirmByOrder = (gatewayOrderId: string) =>
    runExclusive(() => confirm({ reference: { gatewayOrderId }, end: "finished" }, FINISHED_CHECK_MS));

  /** Picks up a top-up that had no answer when the user left the screen or closed the app. */
  const resumeOpenTopup = () =>
    runExclusive(async () => {
      const { openTopup } = useOpenTopupStore.getState();
      if (!openTopup) return;

      setPhase("confirming");
      try {
        await fetchStatus(openTopup.reference);
      } catch (error) {
        if (getApiError(error).status === NOT_FOUND) {
          endTopup(openTopup.reference); // someone else's: another user signed in on this device
          return;
        }
      }
      await confirm(openTopup, CLOSED_CHECK_MS);
    });

  /** The user asked for a check. The background checks stay silent, so the button doesn't flicker. */
  const checkAgain = async () => {
    setIsChecking(true);
    checkUntilRef.current = Date.now() + BACKGROUND_CHECK_MS;
    await refetchStatus();
    setIsChecking(false);
  };

  return {
    topup,
    confirmByOrder,
    resumeOpenTopup,
    phase,
    /** Null until a top-up ends. A late answer from the server replaces an undecided one. */
    outcome,
    /** Back to the form. The user has decided not to wait for an undecided top-up any longer. */
    clearOutcome: () => {
      if (undecided) endTopup(undecided);
      setSettled(null);
    },
    checkAgain,
    isChecking,
  };
}
