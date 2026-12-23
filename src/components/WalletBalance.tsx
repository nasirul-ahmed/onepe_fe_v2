"use client";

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

/**
 * The wallet balance with its loading, error and signed-out states (Home and Top-up).
 * A balance that could not be loaded is never shown as ₹0.00.
 */
export default function WalletBalance({ large = false }: { large?: boolean }) {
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
        className="uppercase tracking-[0.1em] text-on-surface-variant font-bold"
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
          variant={large ? "h3" : "h6"}
          weight={large ? "extrabold" : "semibold"}
          className="leading-none text-on-surface tabular-nums"
        >
          {renderValue()}
        </Typography>
      </div>

      {note && (
        <p role="status" className={cn("mt-2 text-xs", needsLogin ? "text-on-surface-variant" : "text-error")}>
          {note}
        </p>
      )}

      <Button
        className="mt-4 w-fit rounded-full border border-outline-variant bg-surface-2 px-4 py-2 text-xs font-medium text-on-surface"
        onClick={() => (needsLogin ? navigate(ROUTE_PATHS.LOGIN) : refetch())}
        disabled={isFetching}
      >
        {needsLogin ? "Log in" : "Refresh Balance"}
      </Button>
    </div>
  );
}
