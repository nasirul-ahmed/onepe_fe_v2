"use client";
import { type FormEvent, useRef, useState } from "react";
import { ChevronDown, ChevronLeft } from "lucide-react";
import { useSearchParams } from "next/navigation";
import TextField from "@/components/TextField";
import Button from "@/components/Button";
import Logo from "@/components/Logo";
import { ROUTE_PATHS } from "@/config/routes";
import { useRequestOtp, useVerifyOtp } from "@/hooks/useAuth";
import { useCountdown } from "@/hooks/useCountdown";
import { getRequestOtpMessage, getVerifyOtpMessage } from "@/lib/otpErrors";
import styles from "@/styles/pages/login.module.css";
import { useNavigation } from "@/hooks/useNavigate";
import { pageAfterLogin } from "@/lib/links";
import { useAppStore } from "@/store/app-store";

const PHONE_LENGTH = 10;
const OTP_LENGTH = 6;
/** Stops repeated taps from using up the server's limit of 5 codes in 5 minutes. */
const RESEND_WAIT_SECONDS = 30;

export function LoginForm() {
  const { navigate } = useNavigation();
  const searchParams = useSearchParams();
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState<"phone" | "otp">("phone");

  const inputRef = useRef<HTMLInputElement>(null);
  // A second Enter or tap can arrive before `isBusy` is rendered, and each code check uses up one of 5 tries.
  const isLocked = useRef(false);
  const { secondsLeft: resendWait, start: startResendWait } = useCountdown();

  const otpRequest = useRequestOtp();
  const verification = useVerifyOtp();

  // Still busy after success, until the next page opens, so the used code can't be sent twice.
  const isVerifying = verification.isPending || verification.isSuccess;
  const isBusy = otpRequest.isPending || isVerifying;
  const isComplete = step === "phone" ? phone.length === PHONE_LENGTH : otp.length === OTP_LENGTH;

  const errorMessage = verification.error
    ? getVerifyOtpMessage(verification.error)
    : otpRequest.error
      ? getRequestOtpMessage(otpRequest.error)
      : undefined;

  const clearErrors = () => {
    // Only failed requests: resetting one in progress would drop its result.
    if (otpRequest.isError) otpRequest.reset();
    if (verification.isError) verification.reset();
  };

  const focusInput = () => inputRef.current?.focus();

  const sendCode = () => {
    if (isLocked.current) return;
    isLocked.current = true;
    clearErrors();
    otpRequest.mutate(phone, {
      onSuccess: () => {
        if (step === "otp") showSnackbar("New code sent");
        setOtp("");
        setStep("otp");
        startResendWait(RESEND_WAIT_SECONDS);
        focusInput();
      },
      onError: focusInput,
      onSettled: () => {
        isLocked.current = false;
      },
    });
  };

  const verifyCode = () => {
    if (isLocked.current) return;
    isLocked.current = true;
    clearErrors();
    verification.mutate(
      { phone, otp },
      {
        onSuccess: () => navigate(pageAfterLogin(searchParams), { replace: true }),
        onError: () => {
          isLocked.current = false;
          focusInput();
        },
      },
    );
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (isBusy || !isComplete) return;
    if (step === "phone") sendCode();
    else verifyCode();
  };

  const backToPhone = () => {
    clearErrors();
    setOtp("");
    setStep("phone");
  };

  const onSelectLanguage = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    navigate(ROUTE_PATHS.SELECT_LANGUAGE);
  };

  return (
    <form className={styles.container} onSubmit={handleSubmit} noValidate>
      <div className={styles.header}>
        <h1 className={styles.logo}>
          <Logo className="h-14" />
        </h1>
        <div className={styles.headerActions}>
          <button
            type="button"
            className={styles.langButton}
            onClick={(e) => onSelectLanguage(e)}
          >
            <span>Eng</span>
            <ChevronDown size={20} />
          </button>
          <button
            type="button"
            className={styles.skipButton}
            onClick={() => navigate(ROUTE_PATHS.HOME)}
          >
            Skip
          </button>
        </div>
      </div>

      {/* Back Navigation */}
      {step === "otp" && (
        <div className={styles.backSection}>
          <button
            type="button"
            className={styles.backButton}
            onClick={backToPhone}
            disabled={isBusy}
          >
            <ChevronLeft size={24} />
            <span>Back</span>
          </button>
        </div>
      )}

      {/* Form Content */}
      <div className={styles.content}>
        <div className={styles.inputGroup}>
          {step === "phone" ? (
            <TextField
              key="phone"
              ref={inputRef}
              name="phone"
              type="tel"
              inputMode="numeric"
              autoComplete="tel-national"
              label="Phone number"
              value={phone}
              onChange={(e) => {
                clearErrors();
                setPhone(e.target.value.replace(/\D/g, ""));
              }}
              error={errorMessage}
              readOnly={isBusy}
              placeholder="00000 00000"
              maxLength={PHONE_LENGTH}
              startAdornment="+91"
            />
          ) : (
            <TextField
              key="otp"
              ref={inputRef}
              autoFocus
              label="Enter OTP"
              name="otp"
              inputMode="numeric"
              autoComplete="one-time-code"
              className="text-center tracking-[0.5em] text-xl"
              value={otp}
              onChange={(e) => {
                clearErrors();
                // Trimmed here, not with maxLength, so pasting "123 456" keeps all six digits.
                setOtp(e.target.value.replace(/\D/g, "").slice(0, OTP_LENGTH));
              }}
              placeholder="••••••"
              error={errorMessage}
              helperText={`Enter the ${OTP_LENGTH}-digit code sent to +91 ${phone}`}
              readOnly={isBusy}
            />
          )}

          {step === "otp" && (
            <div className={styles.resendBtn}>
              <button type="button" onClick={sendCode} disabled={isBusy || resendWait > 0}>
                {resendWait > 0 ? `Resend OTP in ${resendWait}s` : "Resend OTP"}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Actions */}
      <div className={styles.footerSection}>
        <p className={styles.disclaimer}>
          Standard carrier rates may apply for SMS. We never share your data.
        </p>

        <Button type="submit" variant="primary" size="lg" fullWidth loading={isBusy} disabled={!isComplete}>
          {step === "phone" ? "Proceed Securely" : "Done"}
        </Button>

        <p className={styles.policyText}>
          {/* TODO: link these once the documents are published */}
          By proceeding, you agree to our Terms & Conditions and Privacy Policy
        </p>
      </div>
    </form>
  );
}
