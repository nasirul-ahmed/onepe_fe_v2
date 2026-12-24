"use client";

import React from "react";
import { CheckCircle2, Clock, Hourglass, XCircle } from "lucide-react";
import Button from "../Button";
import { Typography } from "../Typography";
import { formatPaise } from "@/lib/money";
import type { DemoCheckoutChoice } from "@/hooks/useWalletTopup";

interface DemoCheckoutSheetProps {
  data: {
    amountPaise?: number;
    onChoose?: (choice: DemoCheckoutChoice) => void;
  };
}

const OPTIONS: {
  label: string;
  hint: string;
  choice: NonNullable<DemoCheckoutChoice>;
  icon: React.ReactNode;
  variant: "primary" | "outline" | "danger";
}[] = [
  {
    label: "Pay successfully",
    hint: "The gateway confirms the payment right away.",
    choice: { outcome: "success" },
    icon: <CheckCircle2 size={18} />,
    variant: "primary",
  },
  {
    label: "Succeed after 5 seconds",
    hint: "Shows the confirming state, then the balance updates.",
    choice: { outcome: "success", delayMs: 5000 },
    icon: <Clock size={18} />,
    variant: "outline",
  },
  {
    label: "Stay pending",
    hint: "The gateway never confirms. Nothing is credited.",
    choice: { outcome: "pending" },
    icon: <Hourglass size={18} />,
    variant: "outline",
  },
  {
    label: "Fail the payment",
    hint: "The gateway reports a failure. Nothing is credited.",
    choice: { outcome: "failed" },
    icon: <XCircle size={18} />,
    variant: "danger",
  },
];

/**
 * Stand-in for a real gateway's checkout page, shown only for gateway "demo" (dev). Picking an option asks the
 * backend to send the signed webhook; the screen then waits for the server's confirmed status like any gateway.
 */
const DemoCheckoutSheet = ({ data }: DemoCheckoutSheetProps) => {
  const [chosen, setChosen] = React.useState(false);

  const choose = (choice: NonNullable<DemoCheckoutChoice>) => {
    if (chosen) return; // one choice per checkout
    setChosen(true);
    data.onChoose?.(choice);
  };

  return (
    <div className="flex flex-col gap-3 pt-3">
      <Typography variant="p" className="text-on-surface-variant text-sm">
        {`Simulated gateway — no real money moves. Amount: ${formatPaise(data.amountPaise ?? 0)}`}
      </Typography>

      {OPTIONS.map(({ label, hint, choice, icon, variant }) => (
        <Button
          key={label}
          variant={variant}
          fullWidth
          disabled={chosen}
          onClick={() => choose(choice)}
          className="flex flex-col items-start gap-0.5 rounded-xl px-4 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-sm font-semibold">
            {icon}
            {label}
          </span>
          <span className="text-xs opacity-80">{hint}</span>
        </Button>
      ))}
    </div>
  );
};

export default DemoCheckoutSheet;
