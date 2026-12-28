"use client";

import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { queryKeys } from "@/hooks/useRecharge";
import { API_ERROR_CODES, type ApiError } from "@/lib/apiError";
import OrderStatusView from "@/modules/orders/OrderStatusView";
import { usePaymentAttempt } from "@/modules/orders/usePaymentAttempt";
import { initiateMobileRecharge } from "@/services/mobileRecharge.service";
import { type RechargeDetails, useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useRechargeStore } from "@/store/recharge-store";
import { RECHARGE_STEPS } from "./steps";
import { ConfirmPlanView, type PlanFailure } from "./views/ConfirmPlanView";
import { RechargeDetailsView } from "./views/RechargeDetailsView";
import SelectPlanView from "./views/SelectPlanView";

export default function RechargeModule() {
  const searchParams = useSearchParams();
  const { navigate } = useNavigation();
  const queryClient = useQueryClient();

  const step = searchParams.get("step") || "details";
  const orderId = searchParams.get("orderId");
  const isStatus = step === "recharge-status";

  const { selectedContact, selectedPlan, setSelectedPlan, reset } = useRechargeStore();
  const details: RechargeDetails | null =
    selectedContact?.phone && selectedPlan?.id
      ? {
          mobileNumber: selectedContact.phone,
          operatorId: selectedContact.operator ?? "",
          circleId: selectedContact.circle ?? "",
          planId: selectedPlan.id,
        }
      : null;

  /** The plan changed since the list was loaded. */
  const explain = (error: ApiError): PlanFailure | null => {
    const isNewPrice = error.code === API_ERROR_CODES.PLAN_PRICE_CHANGED && !!error.currentAmount;
    if (!selectedPlan || (!isNewPrice && error.code !== API_ERROR_CODES.PLAN_UNAVAILABLE)) return null;

    void queryClient.invalidateQueries({ queryKey: queryKeys.allMobilePlans }); // the list is out of date too
    if (!isNewPrice) {
      return {
        kind: "plan-unavailable",
        message: "This plan is no longer available. You haven't been charged. Choose another plan.",
      };
    }
    const newAmount = error.currentAmount!;
    setSelectedPlan({ ...selectedPlan, amount: newAmount });
    return {
      kind: "price-changed",
      message: "The price of this plan has changed. You haven't been charged.",
      oldAmount: Number(selectedPlan.amount),
      newAmount,
    };
  };

  const { submit, isSubmitting, failure, confirmNotCharged } = usePaymentAttempt<RechargeDetails, PlanFailure>({
    store: useRechargeAttemptStore,
    noun: "recharge",
    details,
    send: (request) => initiateMobileRecharge({ ...request, expectedAmount: Number(selectedPlan?.amount) }),
    statusPath: RECHARGE_STEPS.status,
    shownOrderId: isStatus ? orderId : null,
    step,
    explain,
  });

  // The next recharge starts empty.
  useEffect(() => {
    if (isStatus) reset();
  }, [isStatus, reset]);

  return (
    <div className="flex-1 flex flex-col min-h-0 overflow-hidden relative w-full">
      {step === "details" && <RechargeDetailsView onNext={() => navigate(RECHARGE_STEPS.plans)} />}
      {step === "plans" && <SelectPlanView onSelect={() => navigate(RECHARGE_STEPS.confirm)} />}
      {step === "confirm" && (
        <ConfirmPlanView
          onProceed={submit}
          onChangePlan={() => navigate(RECHARGE_STEPS.plans)}
          isSubmitting={isSubmitting}
          failure={failure}
          onConfirmedNotCharged={confirmNotCharged}
        />
      )}
      {isStatus && (
        <OrderStatusView
          orderId={orderId}
          onDone={() => navigate(ROUTE_PATHS.HOME)}
          onRetry={() => navigate(RECHARGE_STEPS.details)}
        />
      )}
    </div>
  );
}
