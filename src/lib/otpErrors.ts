import { API_ERROR_CODES, type ApiError, getApiError, isRejectedByServer } from "./apiError";

const RATE_LIMITED = 429;

/** Problems that aren't about what the user typed: no connection, rate limit, server failure. */
function getGeneralMessage({ status, retryAfterSeconds }: ApiError): string | undefined {
  if (status === undefined) return "Couldn't reach OnePe. Check your connection and try again.";
  if (status === RATE_LIMITED) {
    if (!retryAfterSeconds) return "Too many tries. Wait a few minutes and try again.";
    const minutes = Math.ceil(retryAfterSeconds / 60);
    return `Too many tries. Try again in ${minutes} ${minutes === 1 ? "minute" : "minutes"}.`;
  }
  if (status >= 500) return "Something went wrong on our side. Try again in a moment.";
}

export function getRequestOtpMessage(error: unknown): string {
  const apiError = getApiError(error);
  return getGeneralMessage(apiError) ?? "We couldn't send a code to this number. Check it and try again.";
}

export function getVerifyOtpMessage(error: unknown): string {
  const apiError = getApiError(error);

  switch (apiError.code) {
    case API_ERROR_CODES.OTP_INVALID:
      return "That code isn't right. Check it and try again.";
    case API_ERROR_CODES.OTP_EXPIRED:
      return "This code has expired. Request a new one.";
    // Also a 429, but waiting doesn't help: the code itself is used up.
    case API_ERROR_CODES.TOO_MANY_OTP_ATTEMPTS:
      return "Too many wrong tries. Request a new code.";
  }

  return (
    getGeneralMessage(apiError) ??
    (isRejectedByServer(apiError)
      ? "We couldn't log you in with this code. Request a new one."
      : "Something went wrong. Try again.")
  );
}
