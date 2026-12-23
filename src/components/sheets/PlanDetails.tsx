"use client";

import { useSearchParams } from "next/navigation";
import Button from "../Button";
import { Typography } from "../Typography";
import { useNavigation } from "@/hooks/useNavigate";
import { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";
import { useAppStore } from "@/store/app-store";
import { useRechargeStore } from "@/store/recharge-store";

interface PlanDetailsProps {
  data: { planDetails?: MobileRechargePlan };
}

function PlanFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-surface-variant/40 p-4 rounded-xl border border-outline-variant/30">
      <dt className="text-sm text-on-surface-variant mb-1">{label}</dt>
      <dd className="font-bold text-on-surface">{value}</dd>
    </div>
  );
}

const PlanDetails = ({ data }: PlanDetailsProps) => {
  const { navigate } = useNavigation();
  const closeSheet = useAppStore((s) => s.closeSheet);
  const setSelectedPlan = useRechargeStore((s) => s.setSelectedPlan);
  const isConfirming = useSearchParams().get("step") === "confirm";

  const plan = data.planDetails;
  if (!plan) return null;

  const benefits = [
    plan.benefits?.unlimitedCalls ? "Unlimited voice calls" : null,
    typeof plan.benefits?.sms === "string" ? plan.benefits.sms : null,
  ].filter((benefit): benefit is string => !!benefit);

  const choosePlan = () => {
    setSelectedPlan(plan);
    closeSheet();
    navigate("/services/recharge?step=confirm");
  };

  return (
    <div className="space-y-5 pt-3">
      <dl className="grid grid-cols-2 gap-3">
        <PlanFact label="Validity" value={plan.validity} />
        <PlanFact label="Data" value={plan.data} />
      </dl>

      {plan.description && (
        <div>
          <Typography variant="p" className="text-on-surface-variant mb-1">
            Plan Description
          </Typography>
          <Typography variant="p" className="text-on-surface font-medium leading-relaxed">
            {plan.description}
          </Typography>
        </div>
      )}

      {benefits.length > 0 && (
        <div className="border-t border-outline-variant/50 pt-4">
          <Typography variant="small" className="font-bold text-on-surface mb-3">
            Included Benefits
          </Typography>
          <ul className="space-y-2.5 text-sm font-medium text-on-surface">
            {benefits.map((benefit) => (
              <li key={benefit} className="flex items-center gap-2.5">
                <span className="w-2 h-2 rounded-full bg-primary shrink-0" aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* On the confirm step this plan is already chosen; the pay button is behind the sheet. */}
      {!isConfirming && (
        <Button variant="primary" size="lg" fullWidth onClick={choosePlan}>
          {`Proceed with ₹${plan.amount}`}
        </Button>
      )}
    </div>
  );
};

export default PlanDetails;
