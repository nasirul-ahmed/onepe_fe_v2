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
import { Typography } from "@/components/Typography";
import { canShareReceipt, RECEIPT_EXCLUDE, renderReceipt, shareReceipt } from "@/lib/receipt";
import { cn } from "@/lib/utils";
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
  iconClass: string;
  title: string;
  subtitle: string;
}

const IN_PROGRESS: StatusDisplay = {
  icon: Loader2,
  iconClass: "text-primary animate-spin",
  title: "Recharge in Progress",
  subtitle: "Please wait while we process your recharge.",
};

/** Keyed by the backend's ServiceOrderStatus, lower-cased. */
const STATUS_DISPLAY: Record<string, StatusDisplay> = {
  initiated: IN_PROGRESS,
  processing: IN_PROGRESS,
  pending: {
    icon: AlertCircle,
    iconClass: "text-warning",
    title: "Recharge Pending",
    subtitle: "We are waiting for operator confirmation.",
  },
  success: {
    icon: CheckCircle2,
    iconClass: "text-success",
    title: "Recharge Successful",
    subtitle: "Your recharge has been processed successfully.",
  },
  failed: {
    icon: XCircle,
    iconClass: "text-error",
    title: "Recharge Failed",
    subtitle: "No money was taken. The held amount is back in your wallet.",
  },
};

interface DetailRowProps {
  icon: LucideIcon;
  label: string;
  value: string;
}

function DetailRow({ icon: Icon, label, value }: DetailRowProps) {
  return (
    <div className="flex justify-between items-start gap-4 text-sm">
      <dt className="flex items-center gap-2 text-on-surface-variant shrink-0">
        <Icon size={16} aria-hidden="true" />
        {label}
      </dt>
      <dd className="font-semibold text-on-surface text-right break-all select-text">{value}</dd>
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

  return { ...query, hasTimedOut: hasTimedOut && !isTerminal, checkAgain };
}

export function RechargeStatusView({ onDone, onRetry }: RechargeStatusViewProps) {
  const receiptRef = React.useRef<HTMLDivElement>(null);
  const orderId = useSearchParams().get("orderId");
  const resetRecharge = useRechargeStore((s) => s.reset);
  const [receiptError, setReceiptError] = React.useState<string | null>(null);

  const { data: order, isLoading, isFetching, hasTimedOut, checkAgain } = useOrderStatus(orderId);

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
  const { icon: StatusIcon, iconClass, title, subtitle } = STATUS_DISPLAY[status] ?? IN_PROGRESS;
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
    <div className="flex-1 min-h-0 overflow-y-auto">
      <div ref={receiptRef} className="bg-background">
        <div
          role="status"
          className="flex flex-col items-center text-center p-4 bg-surface-1 rounded-b-[2.5rem]"
        >
          <StatusIcon className={cn("w-16 h-16 mb-2", iconClass)} aria-hidden="true" />
          <Typography as="h2" variant="h4" weight="bold" className="mb-1 text-center">
            {title}
          </Typography>
          <Typography variant="p" className="text-on-surface-variant max-w-[280px] text-center">
            {subtitle}
          </Typography>
          <Typography variant="h4" as="p" weight="bold" className="mt-2 tabular-nums">
            ₹{order.amount}
          </Typography>
        </div>

        <div className="p-5">
          <div className="bg-surface rounded-3xl p-5 border border-outline-variant shadow-sm">
            <h3 className="mb-4 text-xs font-bold tracking-wider uppercase text-on-surface-variant">
              Transaction Details
            </h3>
            <dl className="space-y-4">
              <DetailRow icon={Phone} label="Mobile Number" value={order.targetIdentifier} />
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

      <div className="px-5 pb-6 space-y-4" {...RECEIPT_EXCLUDE}>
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
