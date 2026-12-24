"use client";

import Chip from "@mui/material/Chip";
import Button from "@/components/Button";
import type { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";
import { getPlanBenefits } from "../planBenefits";

interface PlanCardProps {
  plan: MobileRechargePlan;
  onSelect: (plan: MobileRechargePlan) => void;
  onShowDetails: (plan: MobileRechargePlan) => void;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col">
      <dt className="text-xs text-on-surface-variant">{label}</dt>
      <dd className="text-sm font-semibold text-on-surface">{value}</dd>
    </div>
  );
}

export default function PlanCard({ plan, onSelect, onShowDetails }: PlanCardProps) {
  const price = `₹${plan.amount}`;
  const facts = [plan.validity, plan.data].filter(Boolean).join(", ");
  const benefits = getPlanBenefits(plan);

  return (
    <li className="relative flex flex-col gap-2 rounded-2xl border border-outline-variant bg-surface p-4 shadow-elevation-1 has-[>button:active]:bg-surface-variant">
      {/* Covers the card, so tapping anywhere but Details picks the plan. */}
      <button
        type="button"
        aria-label={`Choose ${price} plan${facts && `, ${facts}`}`}
        onClick={() => onSelect(plan)}
        className="absolute inset-0 rounded-2xl"
      />

      <div className="flex min-h-11 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xl font-bold tabular-nums text-on-surface">{price}</span>
          {plan.isPopular && <Chip size="small" variant="soft" color="success" label="Popular" />}
        </div>
        <Button
          variant="ghost"
          size="sm"
          className="relative z-10 text-primary"
          aria-label={`Details of the ${price} plan`}
          onClick={() => onShowDetails(plan)}
        >
          Details
        </Button>
      </div>

      {(plan.validity || plan.data) && (
        <dl className="flex gap-8">
          {plan.validity && <Fact label="Validity" value={plan.validity} />}
          {plan.data && <Fact label="Data" value={plan.data} />}
        </dl>
      )}
      {benefits.length > 0 && <p className="text-xs text-on-surface-variant">{benefits.join(" · ")}</p>}
    </li>
  );
}
