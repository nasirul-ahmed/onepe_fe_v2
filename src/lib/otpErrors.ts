import { API_ERROR_CODES, getApiError, getGeneralErrorMessage, isRejectedByServer } from "./apiError";

export function getRequestOtpMessage(error: unknown): string {
  const apiError = getApiError(error);
  return getGeneralErrorMessage(apiError) ?? "We couldn't send a code to this number. Check it and try again.";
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
    getGeneralErrorMessage(apiError) ??
    (isRejectedByServer(apiError)
      ? "We couldn't log you in with this code. Request a new one."
      : "Something went wrong. Try again.")
  );
}
