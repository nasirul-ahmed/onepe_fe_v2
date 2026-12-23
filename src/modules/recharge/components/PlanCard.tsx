"use client";

import { Typography } from "@/components/Typography";
import { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";
import { motion } from "framer-motion";

const PlanCard = ({
  plan,
  onSelect,
}: {
  plan: MobileRechargePlan;
  onSelect: (id: string) => void;
}) => {
  const talktime = plan?.benefits?.["unlimitedCalls"]
    ? "Unlimited Calls"
    : "NA";
    const sms = plan?.benefits?.sms ? ` | ${plan.benefits?.["sms"]}` : "";
  return (
    <motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      onClick={() => onSelect(plan.id)}
      className="block w-full text-left px-4 py-3 rounded-xl border border-border bg-surface hover:bg-muted/50 cursor-pointer transition-all"
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <span className="text-md font-bold text-on-surface">
            ₹{plan.amount}
          </span>
        </div>
        <span className="text-sm font-medium text-secondary">
          {plan.validity}
        </span>
      </div>
      <div className="flex text-xs flex-wrap justify-between gap-x-3 text-secondary">
        <Typography variant={"p"} className="text-[.75rem]">
          Data: {` ${plan.data}`}
        </Typography>
        <Typography variant={"p"} className="text-[.75rem]">
          Benefits: {` ${talktime}${sms}`}
        </Typography>
      </div>
    </motion.button>
  );
};

export default PlanCard;
