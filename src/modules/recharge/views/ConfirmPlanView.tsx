"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import Button from "@/components/Button";
import { Typography } from "@/components/Typography";
import { ROUTE_PATHS } from "@/config/routes";
import { useUserProfile } from "@/hooks/useAuth";
import { useNavigation } from "@/hooks/useNavigate";
import { formatRupees } from "@/lib/money";
import { cleanPhoneNumber, formatCircle, formatMobile, formatOperator } from "@/lib/utils";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { useRechargeStore } from "@/store/recharge-store";
import PlanFact from "../components/PlanFact";
import { RECHARGE_STEPS } from "../steps";

/**
 * Why there is no recharge yet.
 * - unknown: the server may have accepted an earlier, different recharge, so another one could charge twice
 * - retry-safe: the same, but for the recharge on screen, which can be sent again without paying twice
 * - price-changed: amounts in RUPEES; the user decides again at the new price
 * - already-made: the server had this recharge from an earlier, unclear try
 */
export type RechargeFailure =
  | { kind: "insufficient-balance" | "rejected" | "unknown" | "retry-safe" | "plan-unavailable"; message: string }
  | { kind: "already-made"; message: string; orderId: string }
  | { kind: "price-changed"; message: string; oldAmount: number; newAmount: number };

/** These ask the user for a decision in the message itself, so the main button would be a second, unclear one. */
const NEEDS_A_DECISION: RechargeFailure["kind"][] = [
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
  failure: RechargeFailure | null;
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

  // On small phones the message starts below the visible part, and the main button may just have been switched off.
  const failureRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (failure) failureRef.current?.scrollIntoView?.({ block: "end" });
  }, [failure]);

  if (!contact || !plan) return null;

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
            <Typography variant="amount">{formatRupees(Number(plan.amount))}</Typography>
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
            <Alert severity="error" ref={failureRef} className="scroll-mb-4">
              <p>{failure.message}</p>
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
              {failure.kind === "already-made" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={onProceed}>
                    Recharge again
                  </Button>
                  <Button
                    size="sm"
                    className="underline"
                    onClick={() => navigate(RECHARGE_STEPS.status(failure.orderId))}
                  >
                    View that recharge
                  </Button>
                </div>
              )}
              {failure.kind === "retry-safe" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={onProceed}>
                    Try again
                  </Button>
                  <Button size="sm" className="underline" onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}>
                    Check transactions
                  </Button>
                </div>
              )}
              {failure.kind === "insufficient-balance" && (
                <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate(ROUTE_PATHS.WALLET_TOPUP)}>
                  Add money
                </Button>
              )}
              {failure.kind === "unknown" && (
                <div className="mt-3 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}>
                    Check transactions
                  </Button>
                  <Button size="sm" className="underline" onClick={onConfirmedNotCharged}>
                    {"I've checked, recharge again"}
                  </Button>
                </div>
              )}
            </Alert>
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
          {isSubmitting ? "Starting recharge..." : "Proceed to Recharge"}
        </Button>
      </div>
    </div>
  );
}
