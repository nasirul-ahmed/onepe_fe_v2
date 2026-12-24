import httpClient from "@/lib/clients/httpClient";
import { DemoOutcome, TopupStatus } from "@/lib/interfaces/common.interface";

export async function initiateTopup(payload: { amount: number }) {
  const { data } = await httpClient.post("/wallet/topup-initiate", payload);
  return data;
}

/** Polled, so a stalled request must give way to the next one. */
const STATUS_TIMEOUT_MS = 10_000;

/** Server-side status of one of the caller's top-ups (M6). The only source of truth for "paid". */
export async function getTopupStatus(topupId: string) {
  const { data } = await httpClient.get<TopupStatus>(`/wallet/topup/${encodeURIComponent(topupId)}`, {
    timeout: STATUS_TIMEOUT_MS,
  });
  return data;
}

/** Same, by gateway order id — used when Cashfree redirects back with `?order_id=`. */
export async function getTopupStatusByOrder(gatewayOrderId: string) {
  const { data } = await httpClient.get<TopupStatus>(
    `/wallet/topup/by-order/${encodeURIComponent(gatewayOrderId)}`,
    { timeout: STATUS_TIMEOUT_MS },
  );
  return data;
}

/**
 * Demo gateway only (dev): asks the backend to send the signed webhook a real gateway would.
 * The wallet changes only when that webhook is processed server-side.
 */
export async function completeDemoPayment(
  gatewayOrderId: string,
  body: { outcome: DemoOutcome; delayMs?: number },
) {
  const { data } = await httpClient.post(
    `/demo/payments/${encodeURIComponent(gatewayOrderId)}/complete`,
    body,
  );
  return data;
}

export async function getBalance() {
  const { data } = await httpClient.get("/wallet/balance");
  return data;
}

export async function getTransactions<T>({
  page,
  limit,
}: {
  page: number;
  limit: number;
}) {
  const { data } = await httpClient.post("/wallet/trasaction-history", {
    limit,
    page,
  });
  return data as T;
}

export async function getWalletTopuopHistory<T>(pagination: {
  page: number;
  limit: number;
}) {
  const { data } = await httpClient.post<T>("/wallet/topup-history", pagination);
  return data as T;
}
