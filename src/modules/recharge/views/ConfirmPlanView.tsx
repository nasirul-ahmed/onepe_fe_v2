"use client";

import { useLayoutEffect } from "react";
import Card from "@mui/material/Card";
import Button from "@/components/Button";
import { Typography } from "@/components/Typography";
import { useUserProfile } from "@/hooks/useAuth";
import { useNavigation } from "@/hooks/useNavigate";
import { formatRupees } from "@/lib/money";
import { cleanPhoneNumber, formatCircle, formatMobile, formatOperator } from "@/lib/utils";
import PaymentFailureAlert from "@/modules/orders/PaymentFailureAlert";
import type { PaymentFailure } from "@/modules/orders/usePaymentAttempt";
import WalletSource from "@/modules/orders/WalletSource";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { useRechargeStore } from "@/store/recharge-store";
import PlanFact from "../components/PlanFact";
import { RECHARGE_STEPS } from "../steps";

/** Refusals only a recharge has. Amounts are in RUPEES; after a new price the user decides again. */
export type PlanFailure =
  | { kind: "plan-unavailable"; message: string }
  | { kind: "price-changed"; message: string; oldAmount: number; newAmount: number };

/** These ask the user for a decision in the message itself, so the main button would be a second, unclear one. */
const NEEDS_A_DECISION: (PlanFailure | PaymentFailure)["kind"][] = [
  "unknown",
  "retry-safe",
  "price-changed",
  "plan-unavailable",
  "already-made",
];

interface ConfirmPlanViewProps {
  onProceed: () => void;
  onChangePlan: () => void;
  isSubmitting: boolean;
  failure: PlanFailure | PaymentFailure | null;
  /** The user checked their transactions after an unknown outcome and wants to recharge again. */
  onConfirmedNotCharged: () => void;
}

/** The last step before money moves: who gets the recharge, which plan, and what it costs. */
export function ConfirmPlanView({
  onProceed,
  onChangePlan,
  isSubmitting,
  failure,
  onConfirmedNotCharged,
}: ConfirmPlanViewProps) {
  const { navigate } = useNavigation();
  const { data: user } = useUserProfile();
  const openSheet = useAppStore((state) => state.openSheet);
  const { selectedContact: contact, selectedPlan: plan } = useRechargeStore();

  // Opened without a number or a plan, for example from a saved link: go back to the step that asks for it.
  useLayoutEffect(() => {
    if (contact && plan) return;
    navigate(contact ? RECHARGE_STEPS.plans : RECHARGE_STEPS.details, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `navigate` is new on every render
  }, [contact, plan]);

  if (!contact || !plan) return null;

  const price = formatRupees(Number(plan.amount));

  const isOwnNumber = contact.phone === cleanPhoneNumber(user?.phone ?? "");
  const ownName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const name = isOwnNumber ? ownName : contact.name;
  const network = [contact.operator && formatOperator(contact.operator), contact.circle && formatCircle(contact.circle)]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
          <Card className="p-4">
            <h2 className="text-xs text-on-surface-variant">Recharge for</h2>
            <p className="break-words text-lg font-semibold tabular-nums text-on-surface">
              {name || formatMobile(contact.phone)}
            </p>
            {name && <p className="text-sm tabular-nums text-on-surface-variant">{formatMobile(contact.phone)}</p>}
            {network && <p className="text-sm text-on-surface-variant">{network}</p>}
          </Card>

          <Card className="flex flex-col gap-3 p-4">
            <div className="flex flex-wrap items-center justify-between gap-x-2">
              <h2 className="text-xs text-on-surface-variant">You pay</h2>
              <Button size="sm" onClick={onChangePlan} disabled={isSubmitting} className="text-primary">
                Change Plan
              </Button>
            </div>
            <div className="flex flex-col gap-1">
              <Typography variant="amount">{price}</Typography>
              <WalletSource />
            </div>
            <dl className="flex flex-wrap gap-x-8 gap-y-2">
              {plan.validity && <PlanFact label="Validity" value={plan.validity} />}
              {plan.data && <PlanFact label="Data" value={plan.data} />}
            </dl>
            {plan.description && <Typography variant="muted">{plan.description}</Typography>}
            <Button
              variant="outline"
              size="sm"
              className="self-start"
              onClick={() => openSheet(SHEET_TYPES.PLAN_DETAILS, { planDetails: plan })}
            >
              View Plan Details
            </Button>
          </Card>

          {failure && (
            <PaymentFailureAlert
              failure={failure}
              noun="recharge"
              onRetry={onProceed}
              onConfirmedNotCharged={onConfirmedNotCharged}
              statusPath={RECHARGE_STEPS.status}
            >
              {failure.kind === "price-changed" && (
                <>
                  <p className="mt-1 font-semibold tabular-nums">
                    {`Old price ${formatRupees(failure.oldAmount)}, new price ${formatRupees(failure.newAmount)}`}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <Button variant="outline" size="sm" onClick={onProceed}>
                      {`Recharge for ${formatRupees(failure.newAmount)}`}
                    </Button>
                    <Button size="sm" className="underline" onClick={onChangePlan}>
                      Choose another plan
                    </Button>
                  </div>
                </>
              )}
              {failure.kind === "plan-unavailable" && (
                <Button variant="outline" size="sm" className="mt-3" onClick={onChangePlan}>
                  Choose another plan
                </Button>
              )}
            </PaymentFailureAlert>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-outline-variant bg-surface p-4">
        <Button
          onClick={onProceed}
          disabled={isSubmitting || (!!failure && NEEDS_A_DECISION.includes(failure.kind))}
          aria-busy={isSubmitting}
          variant="primary"
          size="lg"
          className="mx-auto flex w-full max-w-2xl"
        >
          {isSubmitting ? "Starting recharge..." : `Pay ${price}`}
        </Button>
      </div>
    </div>
  );
}
