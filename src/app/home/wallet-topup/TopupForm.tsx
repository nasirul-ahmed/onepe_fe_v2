"use client";

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import Button from "@/components/Button";
import { Chip } from "@/components/Chip";
import TextField from "@/components/TextField";
import config from "@/config/config.json";
import type { TopupPhase } from "@/hooks/useWalletTopup";
import { formatRupees } from "@/lib/money";
import { MAX_TOPUP_RUPEES, TOPUP_LIMITS_TEXT, canTypeAmount, getAmountError } from "@/lib/topupAmount";

interface TopupFormProps {
  /** Text, not a number: Number("10.") is 10, which would turn a typed "10.5" into 105. */
  amount: string;
  onAmountChange: (amount: string) => void;
  onSubmit: (amountRupees: number) => void;
  phase: TopupPhase;
  /** Set when the form replaces the result panel, which had the focus. */
  takeFocus?: boolean;
}

const PHASE_LABEL: Record<Exclude<TopupPhase, "idle">, string> = {
  creating: "Creating order...",
  checkout: "Waiting for payment...",
  confirming: "Confirming payment...",
};

export default function TopupForm({ amount, onAmountChange, onSubmit, phase, takeFocus = false }: TopupFormProps) {
  const [submitted, setSubmitted] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const submitRef = useRef<HTMLButtonElement>(null);
  const isBusy = phase !== "idle";
  const hasAmount = Number(amount) > 0;

  // Too much is worth saying at once; too little may just be unfinished typing.
  const showError = submitted || Number(amount) > MAX_TOPUP_RUPEES;
  const error = showError ? getAmountError(amount) : undefined;

  useEffect(() => {
    if (!takeFocus) return;
    // With an amount already filled in, focusing the field would only bring up the keyboard.
    (submitRef.current?.disabled ? inputRef : submitRef).current?.focus();
  }, [takeFocus]);

  const changeAmount = (value: string) => {
    setSubmitted(false);
    onAmountChange(value);
  };

  const handleTyping = (event: ChangeEvent<HTMLInputElement>) => {
    const typed = event.target.value.replace(/,/g, "");
    if (canTypeAmount(typed)) changeAmount(typed);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isBusy) return;
    if (getAmountError(amount)) {
      setSubmitted(true);
      inputRef.current?.focus();
      return;
    }
    onSubmit(Number(amount));
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
      <TextField
        ref={inputRef}
        label="Enter Amount"
        name="topup-amount"
        inputMode="decimal"
        enterKeyHint="go"
        autoComplete="off"
        placeholder="0"
        value={amount}
        onChange={handleTyping}
        disabled={isBusy}
        error={error}
        helperText={TOPUP_LIMITS_TEXT}
        className="text-3xl font-bold tabular-nums"
        startAdornment={
          <span aria-hidden="true" className="text-3xl font-bold text-on-surface">
            ₹
          </span>
        }
      />

      <div role="group" aria-label="Quick amounts" className="grid grid-cols-[repeat(auto-fit,minmax(3.25rem,1fr))] gap-2">
        {config.quickAddAmounts.map((value) => (
          <Chip
            key={value}
            label={formatRupees(value)}
            selected={Number(amount) === value}
            disabled={isBusy}
            onClick={() => changeAmount(String(value))}
          />
        ))}
      </div>

      <Button
        ref={submitRef}
        type="submit"
        fullWidth
        variant="primary"
        size="lg"
        disabled={!hasAmount || isBusy}
        aria-busy={isBusy}
      >
        {isBusy ? PHASE_LABEL[phase] : hasAmount ? `Add ${formatRupees(Number(amount))}` : "Add money"}
      </Button>
    </form>
  );
}
