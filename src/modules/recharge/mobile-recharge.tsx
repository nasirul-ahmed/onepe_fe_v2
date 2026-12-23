"use client";

import { useSearchParams } from "next/navigation";
import { useNavigation } from "@/hooks/useNavigate";
import { ROUTE_PATHS } from "@/config/routes";
import { RechargeDetailsView } from "./views/RechargeDetailsView";
import SelectPlanView from "./views/SelectPlanView";
import { ConfirmPlanView, type RechargeFailure } from "./views/ConfirmPlanView";
import { useRechargeStore } from "@/store/recharge-store";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { Contact } from "@/store/recharge-store";
import React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { initiateMobileRecharge } from "@/services/mobileRecharge.service";
import {
  API_ERROR_CODES,
  getApiError,
  isRejectedByServer,
} from "@/lib/apiError";
import { RechargeStatusView } from "./views/RechargeStatusView";

const UNKNOWN_OUTCOME: RechargeFailure = {
  kind: "unknown",
  message:
    "We couldn't confirm whether your last recharge started. Check your transactions before trying again, so you don't pay twice.",
};

function toRechargeFailure(error: unknown): RechargeFailure {
  const apiError = getApiError(error);

  if (apiError.code === API_ERROR_CODES.INSUFFICIENT_BALANCE) {
    return {
      kind: "insufficient-balance",
      message: apiError.message ?? "Your wallet balance is too low for this plan.",
    };
  }
  if (isRejectedByServer(apiError)) {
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
  const queryClient = useQueryClient();
  const { resetPlan } = useRechargeStore();

  const step = searchParams.get("step") || "details";

  const { selectedContact, selectedPlan } = useRechargeStore();

  const { attempt, setAttempt } = useRechargeAttemptStore();
  const [failure, setFailure] = React.useState<RechargeFailure | null>(null);
  const isMountedRef = React.useRef(false);

  React.useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  // This component stays mounted between steps, so each visit to "confirm" starts without old messages.
  // The attempt is not cleared here: an open or unclear request still blocks a new one.
  React.useEffect(() => {
    if (step !== "confirm") setFailure(null);
  }, [step]);

  const handleContactSelected = (data: Partial<Contact>) => {
    navigate(`/services/recharge?step=plans`);
  };

  const handlePlanSelected = () => {
    navigate(`/services/recharge?step=confirm`);
  };

  const handleProceed = async () => {
    if (!selectedContact?.phone || !selectedPlan?.id) return;
    // Read from the store, not the render: two quick taps both see the same rendered value.
    if (useRechargeAttemptStore.getState().attempt !== "idle") return;

    setAttempt("submitting");
    setFailure(null);

    try {
      const { orderId } = await initiateMobileRecharge({
        planId: selectedPlan.id,
        mobileNumber: selectedContact.phone,

        // TODO: remove below details after plan api integrated.
        operatorId: selectedContact.operator || "",
        circleId: selectedContact.circle || "",
        amount: selectedPlan.amount || 0,
      });

      // The order holds money straight away, so cached balances and lists are out of date.
      queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
      queryClient.invalidateQueries({ queryKey: ["transaction-history"] });

      if (!isMountedRef.current) {
        // The user left before the order was confirmed and hasn't seen it, so warn before the next one.
        setAttempt("unknown");
        return;
      }
      setAttempt("idle");
      // Also when they moved to another step: the status of the order that exists comes first.
      navigate(`/services/recharge?step=recharge-status&orderId=${orderId}`);
    } catch (error) {
      const nextFailure = toRechargeFailure(error);
      setFailure(nextFailure);
      setAttempt(nextFailure.kind === "unknown" ? "unknown" : "idle");
    }
  };

  const handleReset = () => {
    resetPlan();
    navigate(`/services/recharge?step=plans`);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative w-full">
      {step === "details" && (
        <RechargeDetailsView onNext={handleContactSelected} />
      )}
      {step === "plans" && <SelectPlanView onSelect={handlePlanSelected} />}
      {step === "confirm" && (
        <ConfirmPlanView
          onProceed={handleProceed}
          onBack={handleReset}
          isSubmitting={attempt === "submitting"}
          failure={attempt === "unknown" ? UNKNOWN_OUTCOME : failure}
          onConfirmedNotCharged={() => setAttempt("idle")}
        />
      )}
      {step === "recharge-status" && (
        <RechargeStatusView
          onDone={() => navigate(ROUTE_PATHS.HOME)}
          onRetry={() => navigate("/services/recharge")}
        />
      )}
    </div>
  );
}
