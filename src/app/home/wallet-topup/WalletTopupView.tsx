"use client";

import React, { useCallback, useRef } from "react";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import { Chip } from "@/components/Chip";
import config from "@/config/config.json";
import { IndianRupee, Loader2, Zap } from "lucide-react";
import styles from "@/styles/pages/wallet-topup.module.css";
import { useWalletTopup, useWalletTopupHistory } from "@/hooks/useWallet";
import SectionHeader from "@/components/SectionHeader";
import { cn } from "@/lib/utils";
import ErrorState from "@/components/ErrorState";
import HistoryListItem from "@/components/HistoryListItem";
import { Typography } from "@/components/Typography";
import GlowCard from "@/components/GlowCard";
import SkeletonList from "@/components/SkeletonList";
import WalletBalance from "@/components/WalletBalance";
import type { TopupPhase, TopupResult } from "@/hooks/useWallet";

type PaymentStatus = TopupResult | "invalid" | "idle";

// "success", "pending" and "refunded" come from the server. "cancelled" and "failed" can also come from the
// checkout closing early, when a UPI app may still have taken the payment, so they don't promise it hasn't.
const STATUS_MESSAGE: Record<PaymentStatus, string | null> = {
  idle: null,
  refunded: "Your payment was refunded.",
  success: "✓ Payment confirmed. Money added to your wallet.",
  pending: "Payment not confirmed yet. Your balance updates as soon as the gateway confirms it.",
  cancelled: "Payment was cancelled. If you already paid, wait for your balance to update before trying again.",
  failed: "Payment failed. If money left your account, wait for your balance to update before trying again.",
  invalid: "Enter an amount between ₹1 and ₹50,000, with at most 2 decimals.",
};

// Mirrors the backend rule (rupees). The backend still enforces it.
const MIN_TOPUP_RUPEES = 1;
const MAX_TOPUP_RUPEES = 50_000;
const RUPEE_AMOUNT = /^\d+(\.\d{1,2})?$/;
/** What may be typed on the way to a valid amount: "10", "10.", "10.5". */
const RUPEE_AMOUNT_IN_PROGRESS = /^\d*(\.\d{0,2})?$/;

function isValidTopupAmount(amount: string): boolean {
  const rupees = Number(amount);
  return RUPEE_AMOUNT.test(amount) && rupees >= MIN_TOPUP_RUPEES && rupees <= MAX_TOPUP_RUPEES;
}

const STATUS_CLASS: Partial<Record<PaymentStatus, string>> = {
  success: "text-success",
  pending: "text-warning",
};

const PHASE_LABEL: Record<Exclude<TopupPhase, "idle">, string> = {
  creating: "Creating order...",
  checkout: "Waiting for payment...",
  confirming: "Confirming payment...",
};

export default function WalletTopupView() {
  // Text, not a number: Number("10.") is 10, which would turn a typed "10.5" into 105.
  const [amount, setAmount] = React.useState("");
  const [status, setStatus] = React.useState<PaymentStatus>("idle");

  const { topup, confirmByOrder, phase, isBusy } = useWalletTopup();

  React.useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // ?amount= pre-fills the input (links from elsewhere in the app).
    const presetAmount = params.get("amount") ?? "";
    if (isValidTopupAmount(presetAmount)) setAmount(presetAmount);

    // Cashfree redirect flows come back here with ?order_id= (backend return_url). Ask the server what happened.
    const orderId = params.get("order_id");
    if (!orderId) return;
    window.history.replaceState(null, "", window.location.pathname); // a refresh must not re-run this
    confirmByOrder(orderId).then(setStatus);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const {
    data: walletHistory,
    isLoading: isHistoryLoading,
    isError: isHistoryError,
    isFetching: isHistoryFetching,
    refetch: refetchHistory,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
  } = useWalletTopupHistory(20);

  // Flatten all pages into one list
  const historyItems = walletHistory?.pages.flatMap((p) => p.items) ?? [];

  const observer = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (isFetchingNextPage) return;

      if (observer.current) observer.current.disconnect();

      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage) {
          fetchNextPage();
        }
      });

      if (node) observer.current.observe(node);
    },
    [isFetchingNextPage, hasNextPage, fetchNextPage],
  );

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const typed = e.target.value.replace(/,/g, "");
    if (RUPEE_AMOUNT_IN_PROGRESS.test(typed)) setAmount(typed);
  };

  const handlePay = async () => {
    if (!isValidTopupAmount(amount)) {
      setStatus("invalid");
      return;
    }

    // The outcome is the server's confirmed top-up status (polled), so the UI never claims money it hasn't got.
    setStatus("idle");
    const result = await topup(Number(amount));
    if (!result) return; // a checkout was already running
    setStatus(result);

    if (result === "success") setAmount("");
  };

  const quickAmounts = config.quickAddAmounts.map((value: number) => ({
    value,
    badge: value === 1000 ? "Popular" : undefined,
  }));

  return (
    <div
      className="flex flex-col w-full pt-3 pb-6"
    >
      <div className="flex-none px-4">
        <GlowCard className="px-4 pt-3 pb-3">
          <div className="flex items-center justify-between">
            <WalletBalance large />

            {/* right */}
            <div
              className="
          flex h-16 w-16 items-center justify-center
          rounded-2xl
          border border-outline-variant
          bg-surface-2
          text-primary
          shadow-elevation-1
        "
            >
              <Zap size={30} fill="currentColor" />
            </div>
          </div>
        </GlowCard>
      </div>
      {/* Add money */}
      <div className="flex-none px-4 mt-2">
        <GlowCard className="px-4 pt-3 pb-3">
          <TextField
            label="Enter Amount"
            name="topup-amount"
            inputMode="decimal"
            autoComplete="off"
            placeholder="0"
            value={amount}
            onChange={handleAmountChange}
            disabled={isBusy}
            fullWidth
            className={cn(styles.amountInput, "text-sm")}
            helperText="Add between ₹1 and ₹50,000 at a time"
            startAdornment={<IndianRupee size={16} className="mt-[2px]" />}
          />

          <div className={styles.chipGrid}>
            {quickAmounts.map(({ value, badge }) => (
              <Chip
                key={value}
                label={`+ ₹${value}`}
                badge={badge}
                onClick={() => !isBusy && setAmount(String(value))}
                className="rounded-xl text-[0.7rem]"
              />
            ))}
          </div>

          {/* Status message */}
          {STATUS_MESSAGE[status] && (
            <Typography
              variant={"p"}
              role="status"
              className={cn(STATUS_CLASS[status] ?? "text-error", "text-xs")}
            >
              {STATUS_MESSAGE[status]}
            </Typography>
          )}

          <Button
            fullWidth
            variant="primary"
            size="lg"
            onClick={handlePay}
            disabled={!(Number(amount) > 0) || isBusy}
            aria-busy={isBusy}
          >
            {phase === "idle" ? `Add ₹${amount || 0}` : PHASE_LABEL[phase]}
          </Button>
          {/* </section> */}
        </GlowCard>
      </div>

      {/* Topup history list */}
      <SectionHeader title="Wallet History" classes="mt-2 ml-4" />
      {/* History Area */}
      <section className="mx-4 mt-2 flex flex-col gap-2">
        {isHistoryLoading && <SkeletonList count={4} />}

        {isHistoryError && (
          <ErrorState
            message="Couldn't load your wallet history."
            onRetry={() => refetchHistory()}
            isRetrying={isHistoryFetching}
          />
        )}

        {walletHistory && historyItems.length === 0 && (
          <p className="py-8 text-center text-sm text-on-surface-variant">
            Your top-ups will appear here.
          </p>
        )}

        {historyItems.map((item, index) => (
          <HistoryListItem
            key={item.id}
            item={{ ...item, type: "credit" }} // a top-up always adds money
            index={index}
            fallbackIcon={<IndianRupee />}
          />
        ))}

        <div ref={sentinelRef} className="h-4 w-full" />

        {isFetchingNextPage && (
          <div className="flex justify-center py-4 pb-10">
            <Loader2 className="animate-spin text-on-surface-variant" size={20} />
          </div>
        )}

        {!hasNextPage && historyItems.length > 0 && (
          <p className="text-center text-xs text-on-surface-variant py-4">
            {`You've reached the end`}
          </p>
        )}
      </section>
    </div>
  );
}
