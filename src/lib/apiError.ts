import { AxiosError } from "axios";

/** Backend error codes the UI reacts to (onepe_be/src/shared/constants/error-codes.ts). */
export const API_ERROR_CODES = {
  INSUFFICIENT_BALANCE: 3000,
} as const;

export interface ApiError {
  /** HTTP status, or undefined when no response arrived (offline, timeout). */
  status?: number;
  code?: number;
  message?: string;
}

export function getApiError(error: unknown): ApiError {
  if (!(error instanceof AxiosError)) return {};
  const body = error.response?.data as { code?: number; message?: unknown } | undefined;
  return {
    status: error.response?.status,
    code: typeof body?.code === "number" ? body.code : undefined,
    message: typeof body?.message === "string" ? body.message : undefined,
  };
}

/** True only when the server definitely refused the request (4xx), so nothing was started. */
export function isRejectedByServer({ status }: ApiError): boolean {
  return status !== undefined && status >= 400 && status < 500;
}
