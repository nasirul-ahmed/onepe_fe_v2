import { formatRupees } from "@/lib/money";
import type { Bill } from "@/services/bills.service";

const RUPEE_AMOUNT = /^\d+(\.\d{1,2})?$/;
const QUICK_AMOUNTS = [100, 200, 500, 1000];

/** RUPEES to pay, or null while the typed amount isn't allowed. */
export function getPayable(bill: Bill, typed: string): number | null {
  if (bill.amountMode === "exact") return bill.amount;
  const amount = Number(typed);
  return RUPEE_AMOUNT.test(typed) && amount >= bill.minAmount && amount <= bill.maxAmount ? amount : null;
}

export const getLimitsText = ({ minAmount, maxAmount }: Bill) =>
  `Between ${formatRupees(minAmount)} and ${formatRupees(maxAmount)}`;

/** One-tap amounts: everything owed first, then round ones that are allowed. */
export function getQuickAmounts({ amount, minAmount, maxAmount }: Bill): { label: string; amount: number }[] {
  const round = QUICK_AMOUNTS.filter((value) => value >= minAmount && value <= maxAmount && value !== amount);
  return [
    ...(amount === null ? [] : [{ label: "Full amount", amount }]),
    ...round.slice(0, amount === null ? 4 : 2).map((value) => ({ label: formatRupees(value), amount: value })),
  ];
}
