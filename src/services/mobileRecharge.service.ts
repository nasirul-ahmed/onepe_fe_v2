import httpClient from "@/lib/clients/httpClient";

/** Long enough for a slow network. After it the outcome is unknown, which the user is told. */
const INITIATE_TIMEOUT_MS = 60_000;

interface RechargePayload {
  mobileNumber: string;
  operatorId: string;
  circleId: string;
  planId: string;
  /** RUPEES. The price the user agreed to. The server charges its own price, and refuses when the two differ. */
  expectedAmount: number;
  /** The same for every retry of one recharge, so the server can't start it twice. */
  clientRequestId: string;
}

export interface OperatorCircle {
  circle: string;
  circleName: string;
  fromCache: boolean;
  operatorId: string;
  operatorName: string;
  type: string;
}

/** `madeAt` is set when the server already had an order for this request. */
export async function initiateMobileRecharge(payload: RechargePayload) {
  const { data } = await httpClient.post<{ orderId: string; madeAt?: string }>(
    "/services/mobile-recharge/initiate",
    payload,
    { timeout: INITIATE_TIMEOUT_MS },
  );
  return data;
}

export async function detectOperatorCircle(
  phone: string,
): Promise<OperatorCircle> {
  const { data } = await httpClient.get<OperatorCircle>(
    `/services/mobile-recharge/operator?number=${phone}`,
  );
  return data;
}
