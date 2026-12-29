import { AxiosError } from "axios";

/** Backend error codes the UI reacts to (onepe_be/src/shared/constants/error-codes.ts). */
export const API_ERROR_CODES = {
  INSUFFICIENT_BALANCE: 3000,
  OTP_EXPIRED: 6006,
  OTP_INVALID: 6007,
  TOO_MANY_OTP_ATTEMPTS: 6008,
  RECHARGES_UNAVAILABLE: 5004,
  PLAN_PRICE_CHANGED: 10006,
  PLAN_UNAVAILABLE: 10007,
  APP_SERVICE_OFF: 16001,
  BILL_QUOTE_EXPIRED: 18004,
  INVITE_CODE_INVALID: 19000,
  REWARD_EXPIRED: 19003,
} as const;

export interface ApiError {
  /** HTTP status, or undefined when no response arrived (offline, timeout). */
  status?: number;
  code?: number;
  message?: string;
  /** Sent with a rate-limit 429. */
  retryAfterSeconds?: number;
  /** RUPEES. Sent when a plan's price is no longer the one the user agreed to. */
  currentAmount?: number;
}

export function getApiError(error: unknown): ApiError {
  if (!(error instanceof AxiosError)) return {};
  const body = error.response?.data as 
    | { code?: number; message?: unknown; retryAfterSeconds?: unknown; currentAmount?: unknown }
    | undefined;
  return {
    status: error.response?.status,
    code: typeof body?.code === "number" ? body.code : undefined,
    message: typeof body?.message === "string" ? body.message : undefined,
    retryAfterSeconds: typeof body?.retryAfterSeconds === "number" ? body.retryAfterSeconds : undefined,
    currentAmount: typeof body?.currentAmount === "number" ? body.currentAmount : undefined,
  };
}

/** True only when the server definitely refused the request (4xx), so nothing was started. */
export function isRejectedByServer({ status }: ApiError): boolean {
  return status !== undefined && status >= 400 && status < 500;
}

const RATE_LIMITED = 429;

/** Problems that aren't about what the user entered: no connection, rate limit, server failure. */
export function getGeneralErrorMessage({ status, retryAfterSeconds }: ApiError): string | undefined {
  if (status === undefined) return "Couldn't reach OnePe. Check your connection and try again.";
  if (status === RATE_LIMITED) {
    if (!retryAfterSeconds) return "Too many tries. Wait a few minutes and try again.";
    const minutes = Math.ceil(retryAfterSeconds / 60);
    return `Too many tries. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
  }
  if (status >= 500) return "Something went wrong on our side. Try again in a moment.";
}
