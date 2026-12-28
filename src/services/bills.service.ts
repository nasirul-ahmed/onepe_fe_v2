import httpClient from "@/lib/clients/httpClient";

/** Asking a company for a bill can be slow. */
const FETCH_TIMEOUT_MS = 45_000;
/** After it the outcome is unknown, which the user is told. */
const PAY_TIMEOUT_MS = 60_000;

/** One thing the company needs to find the customer, such as a consumer number. */
export interface BillerField {
  name: string;
  label: string;
  /** A regular expression the value must match. */
  pattern: string;
  hint: string;
  keyboard: "numeric" | "text";
  maxLength: number;
}

export interface Biller {
  id: string;
  name: string;
  region: string | null;
  /** The first one is the customer number. */
  fields: BillerField[];
}

/** A bill as the company sent it. All amounts are RUPEES. */
export interface Bill {
  quoteId: string;
  billerName: string;
  customerNumber: string;
  customerName: string | null;
  billNumber: string | null;
  dueDate: string | null;
  /** exact: pay it in full. range: the user chooses an amount inside the limits. */
  amountMode: "exact" | "range";
  /** What is owed, or null when there is nothing owed, such as a DTH top-up. */
  amount: number | null;
  minAmount: number;
  maxAmount: number;
  details: { label: string; value: string }[];
  expiresAt: string;
}

export async function getBillers(service: string): Promise<Biller[]> {
  const { data } = await httpClient.get<{ billers: Biller[] }>("/bills/billers", { params: { service } });
  return data.billers;
}

export async function fetchBill(request: {
  service: string;
  billerId: string;
  inputs: Record<string, string>;
}): Promise<Bill> {
  const { data } = await httpClient.post<Bill>("/bills/fetch", request, { timeout: FETCH_TIMEOUT_MS });
  return data;
}

/** `madeAt` is set when the server already had an order for this request. */
export async function payBill(request: { quoteId: string; amount: number; clientRequestId: string }) {
  const { data } = await httpClient.post<{ orderId: string; madeAt?: string }>("/bills/pay", request, {
    timeout: PAY_TIMEOUT_MS,
  });
  return data;
}
