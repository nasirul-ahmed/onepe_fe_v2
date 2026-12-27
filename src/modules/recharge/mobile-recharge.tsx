"use client";

import { useSearchParams } from "next/navigation";
import { useNavigation } from "@/hooks/useNavigate";
import { ROUTE_PATHS } from "@/config/routes";
import { RechargeDetailsView } from "./views/RechargeDetailsView";
import SelectPlanView from "./views/SelectPlanView";
import { ConfirmPlanView, type RechargeFailure } from "./views/ConfirmPlanView";
import { useRechargeStore } from "@/store/recharge-store";
import { isSameRecharge, type RechargeDetails, useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useQueryClient } from "@tanstack/react-query";
import React from "react";
import { queryKeys } from "@/hooks/useRecharge";
import { useRefreshWallet } from "@/hooks/useWallet";
import { initiateMobileRecharge } from "@/services/mobileRecharge.service";
import { API_ERROR_CODES, type ApiError, getApiError, isRejectedByServer } from "@/lib/apiError";
import { RechargeStatusView } from "./views/RechargeStatusView";
import { formatDateTime } from "@/lib/dates";
import { RECHARGE_STEPS } from "./steps";

const UNKNOWN_OUTCOME: RechargeFailure = {
  kind: "unknown",
  message:
    "We couldn't confirm whether your last recharge started. Check your transactions before trying again, so you don't pay twice.",
};

/** The same recharge can be sent again: the server answers with the first order if there is one. */
const UNKNOWN_BUT_SAFE_TO_RETRY: RechargeFailure = {
  kind: "retry-safe",
  message: "We couldn't confirm whether your recharge started. You can safely try again: you won't be charged twice.",
};

/** An answer to a retry this old isn't what the user is waiting for: they probably want another recharge now. */
const OLD_ORDER_MS = 10 * 60_000;

/** Refused before the server looked the recharge up: signed out, timed out or too many tries. */
const isRefusedAtTheDoor = ({ status }: ApiError) => status === 401 || status === 408 || status === 429;

function toRechargeFailure(apiError: ApiError, shownAmount: number): RechargeFailure {
  if (apiError.code === API_ERROR_CODES.INSUFFICIENT_BALANCE) {
    return {
      kind: "insufficient-balance",
      message: apiError.message ?? "Your wallet balance is too low for this plan.",
    };
  }
  if (apiError.code === API_ERROR_CODES.PLAN_PRICE_CHANGED && apiError.currentAmount) {
    return {
      kind: "price-changed",
      message: "The price of this plan has changed. You haven't been charged.",
      oldAmount: shownAmount,
      newAmount: apiError.currentAmount,
    };
  }
  if (apiError.code === API_ERROR_CODES.PLAN_UNAVAILABLE) {
    return {
      kind: "plan-unavailable",
      message: "This plan is no longer available. You haven't been charged. Choose another plan.",
    };
  }
  if (isRejectedByServer(apiError) || apiError.code === API_ERROR_CODES.RECHARGES_UNAVAILABLE) {
    return {
      kind: "rejected",
      message: apiError.message ?? "This recharge couldn't be started. No money was taken.",
    };
  }
  // No response or a 5xx: the server may already have accepted the order and held the money.
  return UNKNOWN_OUTCOME;
}

export default function RechargeModule() {
  const searchParams = useSearchParams();
  const { navigate } = useNavigation();
  const refreshWallet = useRefreshWallet();
  const queryClient = useQueryClient();

  const step = searchParams.get("step") || "details";
  const shownOrderId = searchParams.get("orderId");

  const { selectedContact, selectedPlan, setSelectedPlan } = useRechargeStore();
  const details: RechargeDetails | null =
    selectedContact?.phone && selectedPlan?.id
      ? {
          mobileNumber: selectedContact.phone,
          operatorId: selectedContact.operator ?? "",
          circleId: selectedContact.circle ?? "",
          planId: selectedPlan.id,
        }
      : null;

  const { attempt, request, setAttempt, requestIdFor, finish } = useRechargeAttemptStore();
  const canRetrySafely = attempt === "unknown" && isSameRecharge(request, details);
  const [failure, setFailure] = React.useState<RechargeFailure | null>(null);
  const isMountedRef = React.useRef(false);
  /** The order just created, until its status screen is open. */
  const openingOrderRef = React.useRef<string | null>(null);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (!openingOrderRef.current) return;
      openingOrderRef.current = null;
      setAttempt("unknown"); // left before the status screen opened
    };
  }, [setAttempt]);

  // Changing the page takes a moment, and the confirm button is still there meanwhile. So the attempt ends when the
  // order's status screen is open, not when the server answers.
  React.useEffect(() => {
    if (!openingOrderRef.current) return;
    const hasOpened = step === "recharge-status" && shownOrderId === openingOrderRef.current;
    openingOrderRef.current = null;
    if (hasOpened) finish();
    else setAttempt("unknown"); // the user went somewhere else and hasn't seen the order
  }, [step, shownOrderId, setAttempt, finish]);

  // This component stays mounted between steps, so each step starts without old messages.
  // The attempt is not cleared here: an open or unclear request still blocks a new one.
  React.useEffect(() => {
    setFailure(null);
  }, [step]);

  const handleProceed = async () => {
    if (!details || !selectedPlan) return;
    // Read from the store, not the render: two quick taps both see the same rendered value.
    const isRetry = useRechargeAttemptStore.getState().attempt === "unknown";
    if (isRetry ? !canRetrySafely : useRechargeAttemptStore.getState().attempt !== "idle") return;
    const shownAmount = Number(selectedPlan.amount);

    setAttempt("submitting");
    setFailure(null);

    try {
      const { orderId, madeAt } = await initiateMobileRecharge({
        ...details,
        expectedAmount: shownAmount,
        clientRequestId: requestIdFor(details),
      });

      // The order holds money straight away, so cached balances and lists are out of date.
      refreshWallet();

      if (!isMountedRef.current) {
        // The user left before the order was confirmed and hasn't seen it, so warn before the next one.
        setAttempt("unknown");
        return;
      }
      if (madeAt && Date.now() - new Date(madeAt).getTime() > OLD_ORDER_MS) {
        finish(); // its outcome is known now, so the next one is a new recharge
        setFailure({
          kind: "already-made",
          message: `You already made this recharge on ${formatDateTime(madeAt)}. Nothing new was charged.`,
          orderId,
        });
        return;
      }
      openingOrderRef.current = orderId;
      // Also when they moved to another step: the status of the order that exists comes first.
      // It replaces the confirm step, so Back can't return to a payment that is already made.
      navigate(RECHARGE_STEPS.status(orderId), { replace: true });
    } catch (error) {
      const apiError = getApiError(error);
      const nextFailure = toRechargeFailure(apiError, shownAmount);
      // A retry that never reached the recharge service says nothing about the first try.
      if (nextFailure.kind === "unknown" || (isRetry && isRefusedAtTheDoor(apiError))) {
        refreshWallet(); // "Check transactions" must not show a list from before the recharge
        setAttempt("unknown"); // shows the warning until a retry is answered or the user says they have checked
        return;
      }
      if (nextFailure.kind === "price-changed") {
        setSelectedPlan({ ...selectedPlan, amount: nextFailure.newAmount });
      }
      if (nextFailure.kind === "price-changed" || nextFailure.kind === "plan-unavailable") {
        void queryClient.invalidateQueries({ queryKey: queryKeys.allMobilePlans }); // the list is out of date too
      }
      setFailure(nextFailure);
      setAttempt("idle");
    }
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative w-full">
      {step === "details" && (
        <RechargeDetailsView onNext={() => navigate(RECHARGE_STEPS.plans)} />
      )}
      {step === "plans" && <SelectPlanView onSelect={() => navigate(RECHARGE_STEPS.confirm)} />}
      {step === "confirm" && (
        <ConfirmPlanView
          onProceed={handleProceed}
          onChangePlan={() => navigate(RECHARGE_STEPS.plans)}
          isSubmitting={attempt === "submitting"}
          failure={canRetrySafely ? UNKNOWN_BUT_SAFE_TO_RETRY : attempt === "unknown" ? UNKNOWN_OUTCOME : failure}
          onConfirmedNotCharged={() => setAttempt("idle")}
        />
      )}
      {step === "recharge-status" && (
        <RechargeStatusView
          onDone={() => navigate(ROUTE_PATHS.HOME)}
          onRetry={() => navigate(RECHARGE_STEPS.details)}
        />
      )}
    </div>
  );
}
