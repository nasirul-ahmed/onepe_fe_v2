"use client";

import { useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { ROUTE_PATHS } from "@/config/routes";
import type { ServiceModuleProps } from "@/app/services/factory";
import { useNavigation } from "@/hooks/useNavigate";
import { API_ERROR_CODES, type ApiError } from "@/lib/apiError";
import OrderStatusView from "@/modules/orders/OrderStatusView";
import { usePaymentAttempt } from "@/modules/orders/usePaymentAttempt";
import { payBill } from "@/services/bills.service";
import { type BillPaymentDetails, useBillAttemptStore } from "@/store/bill-attempt-store";
import { useBillStore } from "@/store/bill-store";
import { getPayable } from "./billAmount";
import { billSteps } from "./steps";
import BillDetailsView from "./views/BillDetailsView";
import BillersView from "./views/BillersView";
import ConfirmBillView, { type BillFailure } from "./views/ConfirmBillView";

/**
 * Pays any bill: choose the company, enter the customer's details, check the bill, pay. One screen for every service
 * with `screen: bill_payment`; the companies and what they ask for come from the server.
 */
export default function BillPayment({ service }: ServiceModuleProps) {
  const { navigate } = useNavigation();
  const searchParams = useSearchParams();
  const steps = billSteps(service.slug);
  const step = searchParams.get("step") ?? "billers";
  const orderId = searchParams.get("orderId");

  const { service: chosenFor, biller, bill, amount: typedAmount, chooseBiller, reset } = useBillStore();
  // Choices made for another service don't count here.
  const isOurs = chosenFor === service.slug;
  const amount = isOurs && bill ? getPayable(bill, typedAmount) : null;
  const details: BillPaymentDetails | null = bill && amount !== null ? { quoteId: bill.quoteId, amount } : null;

  const explain = (error: ApiError): BillFailure | null =>
    error.code === API_ERROR_CODES.BILL_QUOTE_EXPIRED
      ? { kind: "bill-expired", message: error.message ?? "This bill must be checked again. You haven't been charged." }
      : null;

  const { submit, isSubmitting, failure, confirmNotCharged } = usePaymentAttempt<BillPaymentDetails, BillFailure>({
    store: useBillAttemptStore,
    noun: "payment",
    details,
    send: payBill,
    statusPath: steps.status,
    shownOrderId: step === "status" ? orderId : null,
    step,
    explain,
  });

  // Opened without the earlier choices, for example from a saved link or after a reload: start where they are missing.
  const isMissingBiller = step === "details" && !(isOurs && biller);
  const isMissingBill = step === "confirm" && !(isOurs && bill);
  useEffect(() => {
    if (isMissingBiller) navigate(steps.billers, { replace: true });
    if (isMissingBill) navigate(isOurs && biller ? steps.details : steps.billers, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `navigate` and `steps` are new on every render
  }, [isMissingBiller, isMissingBill]);

  // The next bill starts empty.
  useEffect(() => {
    if (step === "status") reset();
  }, [step, reset]);

  if (step === "status") {
    return (
      <OrderStatusView
        orderId={orderId}
        onDone={() => navigate(ROUTE_PATHS.HOME)}
        onRetry={() => navigate(steps.billers)}
      />
    );
  }
  if (step === "details") {
    if (!isOurs || !biller) return null;
    return (
      <BillDetailsView
        service={service}
        biller={biller}
        onChangeBiller={() => navigate(steps.billers)}
        onFetched={() => navigate(steps.confirm)}
      />
    );
  }
  if (step === "confirm") {
    if (!isOurs || !biller || !bill) return null;
    return (
      <ConfirmBillView
        service={service}
        biller={biller}
        bill={bill}
        amount={amount}
        onPay={submit}
        isSubmitting={isSubmitting}
        failure={failure}
        onConfirmedNotCharged={confirmNotCharged}
        statusPath={steps.status}
      />
    );
  }
  return (
    <BillersView
      service={service}
      onChoose={(chosen) => {
        chooseBiller(service.slug, chosen);
        navigate(steps.details);
      }}
    />
  );
}
