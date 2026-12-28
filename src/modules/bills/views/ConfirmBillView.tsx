"use client";

import type { ChangeEvent, FormEvent } from "react";
import Card from "@mui/material/Card";
import Button from "@/components/Button";
import { Chip } from "@/components/Chip";
import TextField from "@/components/TextField";
import { Typography } from "@/components/Typography";
import { useFetchBill } from "@/hooks/useBills";
import { useWalletBalance } from "@/hooks/useWallet";
import { formatDate } from "@/lib/dates";
import type { AppService } from "@/lib/interfaces/services";
import { formatPaise, formatRupees } from "@/lib/money";
import { canTypeAmount } from "@/lib/topupAmount";
import PaymentFailureAlert from "@/modules/orders/PaymentFailureAlert";
import type { PaymentFailure } from "@/modules/orders/usePaymentAttempt";
import type { Bill, Biller } from "@/services/bills.service";
import { useBillStore } from "@/store/bill-store";
import { getLimitsText, getQuickAmounts } from "../billAmount";
import BillerAvatar from "../components/BillerAvatar";

/** The bill was fetched too long ago, or something was paid since. */
export interface BillFailure {
  kind: "bill-expired";
  message: string;
}

/** These ask for a decision in the message itself, so the main button would be a second, unclear one. */
const NEEDS_A_DECISION: (BillFailure | PaymentFailure)["kind"][] = [
  "unknown",
  "retry-safe",
  "bill-expired",
  "already-made",
];

interface ConfirmBillViewProps {
  service: AppService;
  biller: Biller;
  bill: Bill;
  /** RUPEES, or null while the typed amount isn't allowed. */
  amount: number | null;
  onPay: () => void;
  isSubmitting: boolean;
  failure: BillFailure | PaymentFailure | null;
  onConfirmedNotCharged: () => void;
  statusPath: (orderId: string) => string;
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-wrap justify-between gap-x-4 text-sm">
      <dt className="text-on-surface-variant">{label}</dt>
      <dd className="ml-auto min-w-0 break-words text-right font-semibold text-on-surface">{value}</dd>
    </div>
  );
}

/** The last step before money moves: whose bill it is, what it costs, and where the money comes from. */
export default function ConfirmBillView({
  service,
  biller,
  bill,
  amount,
  onPay,
  isSubmitting,
  failure,
  onConfirmedNotCharged,
  statusPath,
}: ConfirmBillViewProps) {
  const { inputs, amount: typed, setAmount, setBill } = useBillStore();
  const { data: wallet } = useWalletBalance();
  const refetchBill = useFetchBill();
  const choosesAmount = bill.amountMode === "range";
  const hasWrongAmount = choosesAmount && typed !== "" && amount === null;

  const handleTyping = (event: ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value.replace(/,/g, "");
    if (canTypeAmount(text)) setAmount(text);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onPay();
  };

  const checkBillAgain = () =>
    refetchBill.mutate({ service: service.slug, billerId: biller.id, inputs }, { onSuccess: setBill });

  const isBlocked = !!failure && NEEDS_A_DECISION.includes(failure.kind);

  return (
    <form onSubmit={handleSubmit} noValidate className="flex min-h-0 flex-1 flex-col">
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
          <Card className="flex flex-col gap-4 p-4">
            <div className="flex items-center gap-3">
              <BillerAvatar name={bill.billerName} />
              <div className="min-w-0">
                <h2 className="break-words text-base font-semibold text-on-surface">{bill.billerName}</h2>
                <p className="break-words text-sm text-on-surface-variant">{bill.customerNumber}</p>
              </div>
            </div>
            <dl className="flex flex-col gap-2 border-t border-dashed border-outline-variant pt-3">
              {bill.customerName && <Fact label="Name" value={bill.customerName} />}
              {bill.billNumber && <Fact label="Bill number" value={bill.billNumber} />}
              {bill.dueDate && <Fact label="Due date" value={formatDate(bill.dueDate)} />}
              {choosesAmount && bill.amount !== null && <Fact label="Total due" value={formatRupees(bill.amount)} />}
              {bill.details.map(({ label, value }) => (
                <Fact key={label} label={label} value={value} />
              ))}
            </dl>
          </Card>

          <Card className="flex flex-col gap-3 p-4">
            {choosesAmount ? (
              <>
                <TextField
                  label="Amount"
                  name="bill-amount"
                  inputMode="decimal"
                  enterKeyHint="go"
                  autoComplete="off"
                  placeholder="0"
                  value={typed}
                  onChange={handleTyping}
                  disabled={isSubmitting}
                  error={hasWrongAmount ? `${getLimitsText(bill)}.` : undefined}
                  helperText={getLimitsText(bill)}
                  className="text-3xl font-bold tabular-nums"
                  startAdornment={
                    <span aria-hidden="true" className="text-3xl font-bold text-on-surface">
                      ₹
                    </span>
                  }
                />
                <div
                  role="group"
                  aria-label="Quick amounts"
                  className="grid grid-cols-[repeat(auto-fit,minmax(5rem,1fr))] gap-2"
                >
                  {getQuickAmounts(bill).map((quick) => (
                    <Chip
                      key={quick.label}
                      label={quick.label}
                      selected={amount === quick.amount}
                      disabled={isSubmitting}
                      onClick={() => setAmount(String(quick.amount))}
                    />
                  ))}
                </div>
              </>
            ) : (
              <>
                <h3 className="text-xs text-on-surface-variant">You pay</h3>
                <Typography variant="amount">{formatRupees(bill.amount ?? 0)}</Typography>
              </>
            )}
            <p className="text-sm text-on-surface-variant">
              From your OnePe wallet{wallet && ` · ${formatPaise(wallet.availableBalance)} available`}
            </p>
          </Card>

          {failure && (
            <PaymentFailureAlert
              failure={failure}
              noun="payment"
              onRetry={onPay}
              onConfirmedNotCharged={onConfirmedNotCharged}
              statusPath={statusPath}
            >
              {failure.kind === "bill-expired" && (
                <>
                  {refetchBill.isError && <p className="mt-1">{"Couldn't get the bill. Try again."}</p>}
                  <Button
                    variant="outline"
                    size="sm"
                    className="mt-3"
                    onClick={checkBillAgain}
                    disabled={refetchBill.isPending}
                  >
                    {refetchBill.isPending ? "Checking..." : "Check the bill again"}
                  </Button>
                </>
              )}
            </PaymentFailureAlert>
          )}
        </div>
      </div>

      <div className="shrink-0 border-t border-outline-variant bg-surface p-4">
        <Button
          type="submit"
          disabled={isSubmitting || amount === null || isBlocked}
          aria-busy={isSubmitting}
          variant="primary"
          size="lg"
          className="mx-auto flex w-full max-w-2xl"
        >
          {isSubmitting ? "Starting payment..." : amount === null ? "Pay" : `Pay ${formatRupees(amount)}`}
        </Button>
      </div>
    </form>
  );
}
