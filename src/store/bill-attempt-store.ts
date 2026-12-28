import { createAttemptStore } from "./createAttemptStore";

/** One fetched bill at one amount. The server also lets a fetched bill pay for one order only. */
export interface BillPaymentDetails {
  quoteId: string;
  /** RUPEES. */
  amount: number;
}

export const useBillAttemptStore = createAttemptStore<BillPaymentDetails>("bill-payment-attempt", [
  "quoteId",
  "amount",
]);
