export type TransactionType = "credit" | "debit";
export type TransactionStatus = "completed" | "pending" | "processing" | "failed" | "cancelled" | "refunded";

export interface TransactionItem {
  id: string;
  userId: string;
  walletId: string;
  /** PAISE, always positive. `type` gives the direction. */
  amount: number;
  currency: string;
  type: TransactionType;
  status: TransactionStatus;
  description: string | null;
  reference: string | null;
  provider: string | null;
  providerReferenceId: string | null;
  category: string | null;
  idempotencyKey: string | null;
  createdAt: string;
  completedAt: string | null;
  metadata?: Record<string, unknown> | null;
}
