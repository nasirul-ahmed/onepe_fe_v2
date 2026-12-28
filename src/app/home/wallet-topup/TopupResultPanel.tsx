"use client";

import { useEffect, useRef } from "react";
import { CheckCircle2, CircleAlert, CircleSlash, Clock, type LucideIcon, RotateCcw, XCircle } from "lucide-react";
import Button from "@/components/Button";
import ResultIcon, { type ResultTone } from "@/components/ResultIcon";
import { Typography } from "@/components/Typography";
import type { TopupOutcome, TopupResult } from "@/hooks/useWalletTopup";
import { formatPaise } from "@/lib/money";
import { cn } from "@/lib/utils";
import RewardPrompt from "@/modules/rewards/RewardPrompt";

interface TopupResultPanelProps {
  outcome: TopupOutcome;
  /** Back to the amount form. */
  onRestart: () => void;
  onDone: () => void;
  onCheckAgain: () => void;
  isChecking: boolean;
}

interface ResultContent {
  icon: LucideIcon;
  tone: ResultTone;
  title: string;
  message: string;
}

const CONTENT: Record<TopupResult, ResultContent> = {
  success: {
    icon: CheckCircle2,
    tone: "success",
    title: "Money added",
    message: "It's in your wallet and ready to use.",
  },
  pending: {
    icon: Clock,
    tone: "warning",
    title: "Payment not confirmed yet",
    message:
      "We couldn't confirm this payment. We'll keep checking for a few minutes. Don't pay again until this one is settled.",
  },
  unfinished: {
    icon: CircleSlash,
    tone: "neutral",
    title: "Payment not completed",
    message:
      "No payment has reached us. If your UPI or bank app shows you paid, wait for your balance to update before trying again.",
  },
  failed: {
    icon: XCircle,
    tone: "error",
    title: "Payment failed",
    message: "Nothing has been added to your wallet. If money left your account, wait for your balance to update before trying again.",
  },
  refunded: {
    icon: RotateCcw,
    tone: "neutral",
    title: "Payment refunded",
    message: "This payment was refunded and isn't in your wallet.",
  },
  "not-started": {
    icon: CircleAlert,
    tone: "error",
    title: "Payment didn't start",
    message: "You haven't been charged.",
  },
};

/** The end of a top-up. It takes the form's place, so the result can't be missed or paid twice by accident. */
export default function TopupResultPanel({
  outcome,
  onRestart,
  onDone,
  onCheckAgain,
  isChecking,
}: TopupResultPanelProps) {
  const { result } = outcome;
  const { icon, tone, title, message } = CONTENT[result];
  const amountPaise = "amountPaise" in outcome ? outcome.amountPaise : undefined;
  const panelRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLElement>(null);

  // The button that had the focus is gone. Moving to the title also reads the result out.
  useEffect(() => {
    titleRef.current?.focus({ preventScroll: true });
    panelRef.current?.scrollIntoView({ block: "nearest" });
  }, [result]);

  return (
    <div ref={panelRef} className="flex flex-col items-center gap-2 py-2 text-center">
      <ResultIcon icon={icon} tone={tone} />

      <Typography ref={titleRef} variant="h3" as="h2" tabIndex={-1} className="outline-none">
        {title}
      </Typography>
      {amountPaise !== undefined && (
        <Typography variant="amount" className={cn(result !== "success" && "text-on-surface-variant")}>
          {formatPaise(amountPaise)}
        </Typography>
      )}
      <Typography variant="muted" className="max-w-sm">
        {outcome.result === "not-started" ? `${message} ${outcome.reason}` : message}
      </Typography>

      <div className="mt-3 flex w-full max-w-sm flex-col gap-2">
        {result === "success" && (
          <>
            <RewardPrompt />
            <Button variant="primary" fullWidth onClick={onDone}>Done</Button>
            <Button variant="outline" fullWidth onClick={onRestart}>Add more</Button>
          </>
        )}
        {result === "pending" && (
          <>
            <Button variant="primary" fullWidth onClick={onCheckAgain} disabled={isChecking}>
              {isChecking ? "Checking..." : "Check again"}
            </Button>
            <Button variant="outline" fullWidth onClick={onDone}>Go to Home</Button>
            {/* The way out when the server never settles it. */}
            <Button fullWidth onClick={onRestart}>{"I've checked, add money again"}</Button>
          </>
        )}
        {(result === "unfinished" || result === "failed" || result === "refunded" || result === "not-started") && (
          <Button variant="primary" fullWidth onClick={onRestart}>
            {result === "refunded" ? "Add money" : "Try again"}
          </Button>
        )}
      </div>
    </div>
  );
}
