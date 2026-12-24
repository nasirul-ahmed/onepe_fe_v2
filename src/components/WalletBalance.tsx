"use client";

import IconButton from "@mui/material/IconButton";
import Skeleton from "@mui/material/Skeleton";
import { RefreshCw } from "lucide-react";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useWalletBalance } from "@/hooks/useWallet";
import { formatPaise } from "@/lib/money";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import Button from "./Button";
import { Typography } from "./Typography";

/**
 * The wallet balance with its loading, error and signed-out states (Home and Top-up).
 * A balance that could not be loaded is never shown as ₹0.00.
 */
export default function WalletBalance() {
  const { navigate } = useNavigation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const { data, isError, isFetching, isPaused, refetch } = useWalletBalance();

  if (!isAuthenticated) {
    return (
      <div className="flex flex-col items-start gap-3">
        <Typography textColor="muted">Log in to see your balance.</Typography>
        <Button variant="primary" onClick={() => navigate(ROUTE_PATHS.LOGIN)}>
          Log in
        </Button>
      </div>
    );
  }

  const heldBalance = data?.heldBalance ?? 0;

  const renderNote = () => {
    if (isPaused) return data ? "You're offline. This is your last known balance." : "You're offline.";
    if (isFetching && data) return "Updating...";
    if (isError) return data ? "Couldn't refresh. This is your last known balance." : "Couldn't load your balance.";
    if (heldBalance > 0) return `${formatPaise(heldBalance)} more is on hold for recharges in progress.`;
    return null;
  };

  const note = renderNote();
  const showsError = isError && !isFetching;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-2">
        <Typography variant="small" textColor="muted">
          Available balance
        </Typography>
        <IconButton aria-label="Refresh Balance" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCw size={18} aria-hidden="true" className={cn(isFetching && "animate-spin")} />
        </IconButton>
      </div>

      <Typography variant="amount" className="text-[length:min(2rem,9vw)] text-on-surface [overflow-wrap:anywhere]">
        {data && formatPaise(data.availableBalance)}
        {!data && isFetching && <Skeleton width="9rem" aria-label="Loading balance" />}
        {!data && !isFetching && "₹—"}
      </Typography>

      {/* Keeps its line, so the page doesn't jump on each refresh. */}
      <p role="status" className={cn("mt-1 min-h-5 text-sm", showsError ? "text-error" : "text-on-surface-variant")}>
        {note}
      </p>
    </div>
  );
}
