import type { TransactionItem, TransactionStatus } from "@/types/transaction";
import { formatPaise } from "./money";

/** A refunded or cancelled recharge didn't go through either, so people look for it under "Failed". */
export const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "success", label: "Success", statuses: ["completed"] },
  { key: "pending", label: "Pending", statuses: ["pending", "processing"] },
  { key: "failed", label: "Failed", statuses: ["failed", "cancelled", "refunded"] },
] as const satisfies readonly { key: string; label: string; statuses?: readonly TransactionStatus[] }[];

export type StatusFilter = (typeof STATUS_FILTERS)[number]["key"];

const matchesStatus = ({ status }: TransactionItem, filter: StatusFilter) => {
  const option = STATUS_FILTERS.find(({ key }) => key === filter);
  if (!option || !("statuses" in option)) return true;
  return (option.statuses as readonly string[]).includes(status);
};

/** Matches the description, the amount as shown ("₹1,239.00") or typed ("1239"), and the reference. */
const matchesSearch = ({ description, amount, reference }: TransactionItem, search: string) => {
  const text = search.trim().toLowerCase();
  if (!text) return true;
  const shownAmount = formatPaise(amount);
  return [description, reference, shownAmount, shownAmount.replaceAll(",", "")].some((value) =>
    value?.toLowerCase().includes(text),
  );
};

export const filterTransactions = (items: TransactionItem[], status: StatusFilter, search: string) =>
  items.filter((item) => matchesStatus(item, status) && matchesSearch(item, search));
