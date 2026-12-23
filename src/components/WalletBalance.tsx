"use client";

import type { ReactNode } from "react";
import { IndianRupee } from "lucide-react";
import Button from "./Button";
import LoadingDots from "./LoadingDots";
import { Typography } from "./Typography";
import { useWalletBalance } from "@/hooks/useWallet";
import { useNavigation } from "@/hooks/useNavigate";
import { ROUTE_PATHS } from "@/config/routes";
import { useAuthStore } from "@/store/auth-store";
import { formatPaise } from "@/lib/money";
import { cn } from "@/lib/utils";

interface WalletBalanceProps {
  large?: boolean;
  /** Shown next to the refresh button. */
  action?: ReactNode;
}

/**
 * The wallet balance with its loading, error and signed-out states (Home and Top-up).
 * A balance that could not be loaded is never shown as ₹0.00.
 */
export default function WalletBalance({ large = false, action }: WalletBalanceProps) {
  const { navigate } = useNavigation();
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const { data, isError, isFetching, refetch } = useWalletBalance();

  const balance: number | undefined = data?.availableBalance;
  const hasBalance = balance !== undefined && balance !== null;

  const renderValue = () => {
    if (isFetching) return <LoadingDots />;
    if (hasBalance) return formatPaise(balance, { symbol: false }); // balance is paise
    return "—";
  };

  const renderNote = () => {
    if (isFetching) return null;
    if (!isAuthenticated && !hasBalance) return "Log in to see your balance.";
    if (isError && hasBalance) return "Couldn't refresh. This is your last known balance.";
    if (isError || !hasBalance) return "Couldn't load your balance.";
    return null;
  };

  const note = renderNote();
  const needsLogin = !isAuthenticated && !hasBalance;

  return (
    <div className="flex flex-col">
      <Typography
        variant="small"
        className="uppercase tracking-[0.06em] whitespace-nowrap text-on-surface-variant font-bold"
      >
        Wallet Balance
      </Typography>

      <div className="mt-3 flex items-center gap-2">
        <div
          className={cn(
            "flex items-center justify-center rounded-full bg-primary-container text-on-primary-container",
            large ? "h-9 w-9" : "h-6 w-6",
          )}
        >
          <IndianRupee size={large ? 16 : 12} aria-hidden="true" />
        </div>
        <Typography
          variant="amount"
          className={cn("text-on-surface", large ? "text-[clamp(1.5rem,8vw,2rem)]" : "text-2xl")}
        >
          {renderValue()}
        </Typography>
      </div>

      {note && (
        <p role="status" className={cn("mt-2 text-xs", needsLogin ? "text-on-surface-variant" : "text-error")}>
          {note}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => (needsLogin ? navigate(ROUTE_PATHS.LOGIN) : refetch())}
          disabled={isFetching}
          aria-label={needsLogin ? undefined : "Refresh Balance"}
        >
          {needsLogin ? "Log in" : "Refresh"}
        </Button>
        {action}
      </div>
    </div>
  );
}
