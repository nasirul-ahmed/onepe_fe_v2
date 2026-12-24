/** GET /wallet/balance — amounts are PAISE. */
export interface WalletBalance {
  walletId: string;
  totalBalance: number;
  /** Reserved for recharges in progress. */
  heldBalance: number;
  /** What can be spent: total minus held. */
  availableBalance: number;
}

export interface WalletTopup {
  id: string;
  referenceId: string;
  transactionId: string | null;
  userId: string;
  amount: number;
  currency: string;
  gateway: string;
  gatewayOrderId: string | null;
  gatewayPaymentId: string | null;
  status: string;
  description: string | null;
  receipt: string | null;
  createdAt: Date | string;
  updatedAt: Date | string;
}

/** GET /wallet/topup/:topupId — amounts are PAISE. */
export interface TopupStatus {
  topupId: string;
  status: "pending" | "success" | "failed" | "refunded" | "expired";
  /** True once the status will not change any more (anything but pending). */
  isTerminal: boolean;
  amount: number;
  currency: string;
  gateway: "razorpay" | "cashfree" | "demo";
  gatewayOrderId: string;
  createdAt: string;
  updatedAt: string;
}

/** Outcomes the demo gateway can simulate (dev only). */
export type DemoOutcome = "success" | "failed" | "pending";
