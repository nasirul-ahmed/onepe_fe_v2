"use client";

import { WalletIcon, Zap } from "lucide-react";
import Button from "./Button";
import { useNavigation } from "@/hooks/useNavigate";
import ROUTES from "@/config/routes";
import GlowCard from "./GlowCard";
import WalletBalance from "./WalletBalance";

const Wallet = () => {
  const { navigate } = useNavigation();

  return (
    <div className="flex-none">
      <GlowCard className="p-4">
        {/* Pinned to the corner, so a long balance and both buttons keep the full width on narrow phones. */}
        <div className="absolute right-0 top-0 flex h-14 w-14 items-center justify-center rounded-2xl border border-outline-variant bg-surface-2 text-primary shadow-elevation-1">
          <Zap size={30} fill="currentColor" aria-hidden="true" />
        </div>
        <WalletBalance
          action={
            <Button
              variant="primary"
              size="sm"
              icon={WalletIcon}
              onClick={() => navigate(ROUTES.WALLET_TOPUP.path)}
            >
              Add Money
            </Button>
          }
        />
      </GlowCard>
    </div>
  );
};

export default Wallet;
