"use client";

import { type ReactNode, useEffect, useRef } from "react";
import Alert from "@mui/material/Alert";
import Button from "@/components/Button";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import type { PaymentFailure } from "./usePaymentAttempt";

interface PaymentFailureAlertProps {
  failure: PaymentFailure | { kind: string; message: string };
  /** "recharge" or "payment". */
  noun: string;
  onRetry: () => void;
  onConfirmedNotCharged: () => void;
  statusPath: (orderId: string) => string;
  /** The buttons of a failure only this flow has. */
  children?: ReactNode;
}

const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Why the payment didn't start, with what the user can do about it. */
export default function PaymentFailureAlert({
  failure,
  noun,
  onRetry,
  onConfirmedNotCharged,
  statusPath,
  children,
}: PaymentFailureAlertProps) {
  const { navigate } = useNavigation();

  // On small phones the message starts below the visible part, and the main button may just have been switched off.
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollIntoView?.({ block: "end" });
  }, [failure.kind, failure.message]);

  const checkTransactions = () => navigate(ROUTE_PATHS.TRANSACTIONS);

  return (
    <Alert severity="error" ref={ref} className="scroll-mb-4">
      <p>{failure.message}</p>
      {children}
      {failure.kind === "already-made" && "orderId" in failure && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onRetry}>
            {`${noun === "payment" ? "Pay" : capitalize(noun)} again`}
          </Button>
          <Button size="sm" className="underline" onClick={() => navigate(statusPath(failure.orderId))}>
            {`View that ${noun}`}
          </Button>
        </div>
      )}
      {failure.kind === "retry-safe" && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={onRetry}>
            Try again
          </Button>
          <Button size="sm" className="underline" onClick={checkTransactions}>
            Check transactions
          </Button>
        </div>
      )}
      {failure.kind === "insufficient-balance" && (
        <Button variant="outline" size="sm" className="mt-3" onClick={() => navigate(ROUTE_PATHS.WALLET_TOPUP)}>
          Add money
        </Button>
      )}
      {failure.kind === "unknown" && (
        <div className="mt-3 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={checkTransactions}>
            Check transactions
          </Button>
          <Button size="sm" className="underline" onClick={onConfirmedNotCharged}>
            {`I've checked, ${noun === "payment" ? "pay" : noun} again`}
          </Button>
        </div>
      )}
    </Alert>
  );
}
