import { useWalletBalance } from "@/hooks/useWallet";
import { formatPaise } from "@/lib/money";

/** Where the money comes from, on the confirm page of a recharge or bill. */
export default function WalletSource() {
  const { data: wallet } = useWalletBalance();

  return (
    <p className="text-sm text-on-surface-variant">
      From your OnePe wallet{wallet && ` · ${formatPaise(wallet.availableBalance)} available`}
    </p>
  );
}
