"use client";

import React from "react";
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Download,
  Hash,
  Loader2,
  type LucideIcon,
  Phone,
  Share2,
  XCircle,
} from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";
import Button from "@/components/Button";
import ErrorState from "@/components/ErrorState";
import ResultIcon, { type ResultTone } from "@/components/ResultIcon";
import { Typography } from "@/components/Typography";
import { canShareReceipt, RECEIPT_EXCLUDE, renderReceipt, shareReceipt } from "@/lib/receipt";
import { formatRupees } from "@/lib/money";
import { cleanPhoneNumber, formatMobile } from "@/lib/utils";
import { getServiceOrderStatus } from "@/services/serviceOrder.service";
import { useRechargeStore } from "@/store/recharge-store";

interface RechargeStatusViewProps {
  onDone: () => void;
  onRetry?: () => void;
}

const POLL_INTERVAL_MS = 3000;
const POLLING_TIMEOUT_MS = 5 * 60 * 1000;

interface StatusDisplay {
  icon: LucideIcon;
  tone: ResultTone;
  title: string;
  /** `amount` is the formatted recharge amount. */
  subtitle: (amount: string) => string;
}

const IN_PROGRESS: StatusDisplay = {
  icon: Loader2,
  tone: "progress",
  title: "Recharge in Progress",
  subtitle: (amount) => `This usually takes a few seconds. ${amount} is on hold in your wallet until it's done.`,
};

/** Keyed by the backend's ServiceOrderStatus, lower-cased. */
const STATUS_DISPLAY: Record<string, StatusDisplay> = {
  initiated: IN_PROGRESS,
  processing: IN_PROGRESS,
  pending: {
    icon: AlertCircle,
    tone: "warning",
    title: "Recharge Pending",
    subtitle: (amount) =>
      `The operator hasn't confirmed yet. ${amount} stays on hold until they do, so don't recharge again. You can leave this page.`,
  },
  success: {
    icon: CheckCircle2,
    tone: "success",
    title: "Recharge Successful",
    subtitle: () => "The operator confirmed this recharge.",
  },
  failed: {
    icon: XCircle,
    tone: "error",
    title: "Recharge Failed",
    subtitle: () => "No money was taken. The held amount is back in your wallet.",
  },
};

interface DetailRowProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
  return (
    <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-1 text-sm">
      <dt className="flex items-center gap-2 text-on-surface-variant shrink-0">
        <Icon size={16} aria-hidden="true" />
        {label}
      </dt>
      <dd className="ml-auto min-w-0 font-semibold text-on-surface text-right break-all select-text">{value}</dd>
    </div>
  );
}

/** Polls the order until it is final, for at most POLLING_TIMEOUT_MS from when polling (re)started. */
function useOrderStatus(orderId: string | null) {
  const queryClient = useQueryClient();
  const [pollingRound, setPollingRound] = React.useState(0);
  const [hasTimedOut, setHasTimedOut] = React.useState(false);

  React.useEffect(() => {
    setHasTimedOut(false);
    const timer = setTimeout(() => setHasTimedOut(true), POLLING_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [orderId, pollingRound]);

  const query = useQuery({
    queryKey: ["orderStatus", orderId],
    queryFn: () => getServiceOrderStatus(orderId!),
    enabled: !!orderId,
    refetchInterval: ({ state }) =>
      !state.data || state.data.isTerminal || hasTimedOut ? false : POLL_INTERVAL_MS,
    refetchIntervalInBackground: true,
  });

  const isTerminal = query.data?.isTerminal ?? false;

  // A final status settles or releases the held money, so the wallet views must refetch.
  React.useEffect(() => {
    if (!isTerminal) return;
    queryClient.invalidateQueries({ queryKey: ["wallet", "balance"] });
    queryClient.invalidateQueries({ queryKey: ["transaction-history"] });
  }, [isTerminal, queryClient]);

  const checkAgain = () => {
    setPollingRound((round) => round + 1);
    query.refetch();
  };

  return {
    order: query.data,
    isLoading: query.isLoading,
    isFetching: query.isFetching,
    hasTimedOut: hasTimedOut && !isTerminal,
    /** The last check didn't reach the server, so the status shown may be old. */
    isStale: !isTerminal && (query.isRefetchError || query.isPaused),
    checkAgain,
  };
}

export function RechargeStatusView({ onDone, onRetry }: RechargeStatusViewProps) {
  const receiptRef = React.useRef<HTMLDivElement>(null);
  const orderId = useSearchParams().get("orderId");
  const resetRecharge = useRechargeStore((s) => s.reset);
  const [receiptError, setReceiptError] = React.useState<string | null>(null);

  const { order, isLoading, isFetching, hasTimedOut, isStale, checkAgain } = useOrderStatus(orderId);

  React.useEffect(() => {
    resetRecharge();
  }, [resetRecharge]);

  if (!orderId) {
    return <ErrorState message="This recharge link is not valid." />;
  }

  if (isLoading) {
    return (
      <div role="status" className="flex flex-1 flex-col items-center justify-center gap-3">
        <Loader2 className="animate-spin text-primary" size={30} aria-hidden="true" />
        <p className="text-sm text-on-surface-variant">Checking your recharge...</p>
      </div>
    );
  }

  if (!order) {
    return (
      <ErrorState
        message="Couldn't load this recharge. This doesn't mean it failed."
        onRetry={checkAgain}
        isRetrying={isFetching}
      />
    );
  }

  const status = order.status.toLowerCase();
  const amount = formatRupees(Number(order.amount));
  const { icon, tone, title, subtitle } = STATUS_DISPLAY[status] ?? IN_PROGRESS;
  const fileName = `receipt-${orderId}.png`;

  const handleDownload = async () => {
    if (!receiptRef.current) return;
    setReceiptError(null);
    try {
      const link = document.createElement("a");
      link.download = fileName;
      link.href = await renderReceipt(receiptRef.current);
      link.click();
    } catch (error) {
      console.error("Receipt download failed", error);
      setReceiptError("Couldn't create the receipt. Please try again.");
    }
  };

  const handleShare = async () => {
    if (!receiptRef.current) return;
    setReceiptError(null);
    try {
      await shareReceipt(receiptRef.current, fileName);
    } catch (error) {
      console.error("Receipt share failed", error);
      setReceiptError("Couldn't share the receipt. Try downloading it instead.");
    }
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div ref={receiptRef} className="mx-auto w-full max-w-2xl bg-background">
        <div
          role="status"
          className="flex flex-col items-center gap-2 px-4 pb-2 pt-6 text-center"
        >
          <ResultIcon icon={icon} tone={tone} />
          <Typography as="h2" variant="h3">
            {title}
          </Typography>
          <Typography variant="amount">{amount}</Typography>
          <Typography variant="muted" className="max-w-sm">
            {subtitle(amount)}
          </Typography>
        </div>

        <div className="p-4">
          <div className="rounded-3xl border border-outline-variant bg-surface p-5 shadow-elevation-1">
            <h3 className="mb-4 text-xs font-bold tracking-wider uppercase text-on-surface-variant">
              Recharge Details
            </h3>
            <dl className="space-y-4">
              <DetailRow icon={Phone} label="Mobile Number" value={formatMobile(cleanPhoneNumber(order.targetIdentifier))} />
              <DetailRow
                icon={Calendar}
                label="Date & Time"
                value={new Date(order.completedAt ?? order.createdAt).toLocaleString("en-IN", {
                  dateStyle: "medium",
                  timeStyle: "short",
                })}
              />
              <DetailRow icon={Hash} label="Order ID" value={orderId} />
            </dl>
          </div>
        </div>
      </div>

      <div className="mx-auto w-full max-w-2xl space-y-4 px-4 pb-6" {...RECEIPT_EXCLUDE}>
        {isStale && !hasTimedOut && (
          <p role="status" className="text-center text-sm text-on-surface-variant">
            {"Couldn't check for an update. We'll keep trying."}
          </p>
        )}
        {hasTimedOut && (
          <div className="flex flex-col items-center gap-3 text-center text-sm text-on-surface-variant">
            <p>This is taking longer than usual. Your recharge may still go through.</p>
            <Button variant="outline" size="lg" onClick={checkAgain} disabled={isFetching}>
              Check again
            </Button>
          </div>
        )}

        {status === "success" && (
          <div className="flex gap-3">
            {canShareReceipt() && (
              <Button variant="outline" size="lg" className="flex-1" icon={Share2} onClick={handleShare}>
                Share
              </Button>
            )}
            <Button variant="outline" size="lg" className="flex-1" icon={Download} onClick={handleDownload}>
              Download
            </Button>
          </div>
        )}
        {receiptError && (
          <p role="alert" className="text-center text-sm text-error">
            {receiptError}
          </p>
        )}

        {status === "failed" && onRetry && (
          <Button variant="outline" size="lg" fullWidth onClick={onRetry}>
            Start a new recharge
          </Button>
        )}
        <Button variant="primary" size="lg" fullWidth onClick={onDone}>
          Go to Home
        </Button>
      </div>
    </div>
  );
}
