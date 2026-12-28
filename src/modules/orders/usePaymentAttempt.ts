import { useEffect, useRef, useState } from "react";
import { useNavigation } from "@/hooks/useNavigate";
import { useRefreshWallet } from "@/hooks/useWallet";
import { API_ERROR_CODES, type ApiError, getApiError, isRejectedByServer } from "@/lib/apiError";
import { formatDateTime } from "@/lib/dates";
import type { AttemptStore } from "@/store/createAttemptStore";

/**
 * Why there is no order yet, for every kind of payment.
 * - unknown: the server may have accepted an earlier, different payment, so another one could charge twice
 * - retry-safe: the same, but for the payment on screen, which can be sent again without paying twice
 * - already-made: the server had this payment from an earlier, unclear try
 */
export type PaymentFailure =
  | { kind: "insufficient-balance" | "rejected" | "unknown" | "retry-safe"; message: string }
  | { kind: "already-made"; message: string; orderId: string };

/** An answer to a retry this old isn't what the user is waiting for: they probably want another payment now. */
const OLD_ORDER_MS = 10 * 60_000;

/** Refused before the server looked the payment up: signed out, timed out or too many tries. */
const isRefusedAtTheDoor = ({ status }: ApiError) => status === 401 || status === 408 || status === 429;

/** What every payment's refusal means, or null when the order may exist after all. */
export function toPaymentFailure(apiError: ApiError, noun: string): PaymentFailure | null {
  if (apiError.code === API_ERROR_CODES.INSUFFICIENT_BALANCE) {
    return {
      kind: "insufficient-balance",
      message: apiError.message ?? "Your wallet balance is too low for this payment.",
    };
  }
  // The server stays reachable while payments are switched off, so these 503s are clear answers.
  const isSwitchedOff =
    apiError.code === API_ERROR_CODES.RECHARGES_UNAVAILABLE || apiError.code === API_ERROR_CODES.APP_SERVICE_OFF;
  if (isRejectedByServer(apiError) || isSwitchedOff) {
    return { kind: "rejected", message: apiError.message ?? `This ${noun} couldn't be started. No money was taken.` };
  }
  return null; // no response or a 5xx
}

interface PaymentAttemptOptions<Details extends object, Failure> {
  store: AttemptStore<Details>;
  /** "recharge" or "payment", for the messages. */
  noun: string;
  /** What is on screen, or null while something is missing. */
  details: Details | null;
  send: (request: Details & { clientRequestId: string }) => Promise<{ orderId: string; madeAt?: string }>;
  statusPath: (orderId: string) => string;
  /** The order whose status screen is open. */
  shownOrderId: string | null;
  /** The step on screen. Messages belong to one step. */
  step: string;
  /** Refusals that need their own message. Return null for the general ones. */
  explain?: (error: ApiError) => Failure | null;
}

/**
 * Sends one payment and makes sure it can't be charged twice: a double tap, leaving the screen, a lost answer, a
 * reload. Used by every flow that pays from the wallet.
 */
export function usePaymentAttempt<Details extends object, Failure extends { kind: string; message: string } = never>({
  store: useStore,
  noun,
  details,
  send,
  statusPath,
  shownOrderId,
  step,
  explain,
}: PaymentAttemptOptions<Details, Failure>) {
  const { navigate } = useNavigation();
  const refreshWallet = useRefreshWallet();
  const { attempt, request, setAttempt, requestIdFor, finish } = useStore();
  const canRetrySafely = attempt === "unknown" && useStore.isSame(request, details);
  const [failure, setFailure] = useState<PaymentFailure | Failure | null>(null);
  const isMountedRef = useRef(false);
  /** The order just created, until its status screen is open. */
  const openingOrderRef = useRef<string | null>(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (!openingOrderRef.current) return;
      openingOrderRef.current = null;
      setAttempt("unknown"); // left before the status screen opened
    };
  }, [setAttempt]);

  // Changing the page takes a moment, and the pay button is still there meanwhile. So the attempt ends when the
  // order's status screen is open, not when the server answers.
  useEffect(() => {
    if (!openingOrderRef.current) return;
    const hasOpened = shownOrderId === openingOrderRef.current;
    openingOrderRef.current = null;
    if (hasOpened) finish();
    else setAttempt("unknown"); // the user went somewhere else and hasn't seen the order
  }, [step, shownOrderId, setAttempt, finish]);

  // The flow stays mounted between steps, so a message goes away with the step or the payment it was about.
  // The attempt is not cleared here: an open or unclear request still blocks a new one.
  const detailsKey = JSON.stringify(details);
  useEffect(() => {
    setFailure(null);
  }, [step, detailsKey]);

  const submit = async () => {
    if (!details) return;
    // Read from the store, not the render: two quick taps both see the same rendered value.
    const isRetry = useStore.getState().attempt === "unknown";
    if (isRetry ? !canRetrySafely : useStore.getState().attempt !== "idle") return;

    setAttempt("submitting");
    setFailure(null);

    try {
      const { orderId, madeAt } = await send({ ...details, clientRequestId: requestIdFor(details) });

      // The order holds money straight away, so cached balances and lists are out of date.
      refreshWallet();

      if (!isMountedRef.current) {
        // The user left before the order was confirmed and hasn't seen it, so warn before the next one.
        setAttempt("unknown");
        return;
      }
      if (madeAt && Date.now() - new Date(madeAt).getTime() > OLD_ORDER_MS) {
        finish(); // its outcome is known now, so the next one is a new payment
        setFailure({
          kind: "already-made",
          message: `You already made this ${noun} on ${formatDateTime(madeAt)}. Nothing new was charged.`,
          orderId,
        });
        return;
      }
      openingOrderRef.current = orderId;
      // Also when they moved to another step: the status of the order that exists comes first.
      // It replaces the confirm step, so Back can't return to a payment that is already made.
      navigate(statusPath(orderId), { replace: true });
    } catch (error) {
      const apiError = getApiError(error);
      const nextFailure = explain?.(apiError) ?? toPaymentFailure(apiError, noun);
      // A retry that never reached the payment service says nothing about the first try.
      if (!nextFailure || (isRetry && isRefusedAtTheDoor(apiError))) {
        refreshWallet(); // "Check transactions" must not show a list from before the payment
        setAttempt("unknown"); // shows the warning until a retry is answered or the user says they have checked
        return;
      }
      setFailure(nextFailure);
      setAttempt("idle");
    }
  };

  const unclear: PaymentFailure | null =
    attempt !== "unknown"
      ? null
      : canRetrySafely
        ? {
            // The same payment can be sent again: the server answers with the first order if there is one.
            kind: "retry-safe",
            message: `We couldn't confirm whether your ${noun} started. You can safely try again: you won't be charged twice.`,
          }
        : {
            kind: "unknown",
            message: `We couldn't confirm whether your last ${noun} started. Check your transactions before trying again, so you don't pay twice.`,
          };

  return {
    submit,
    isSubmitting: attempt === "submitting",
    failure: unclear ?? failure,
    /** The user checked their transactions after an unknown outcome and wants to pay again. */
    confirmNotCharged: () => setAttempt("idle"),
  };
}
