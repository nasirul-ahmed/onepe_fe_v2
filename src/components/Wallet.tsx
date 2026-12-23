"use client";

import { Zap, LucideWallet } from "lucide-react";
import Button from "./Button";
import { useNavigation } from "@/hooks/useNavigate";
import ROUTES from "@/config/routes";
import GlowCard from "./GlowCard";
import WalletBalance from "./WalletBalance";

const Wallet = () => {
  const { navigate } = useNavigation();

  return (
    <div className="flex-none">
      <GlowCard className="px-4 pt-3 pb-3">
        <div className="flex items-center justify-between">
          <WalletBalance />

          <div className="flex flex-col justify-center items-end gap-2">
            <div
              className="
                flex flex-col h-14 w-14 items-center justify-center
                rounded-2xl
                border border-outline-variant
                bg-surface-2
                text-primary
                shadow-elevation-1"
            >
              <Zap size={30} fill="currentColor" aria-hidden="true" />
            </div>
            <Button
              variant="primary"
              size="sm"
              className="gap-1.5"
              onClick={() => navigate(ROUTES.WALLET_TOPUP.path)}
            >
              <LucideWallet size={14} aria-hidden="true" />
              <span className="font-semibold text-sm">Add Money</span>
            </Button>
          </div>
        </div>
      </GlowCard>
    </div>
  );
};

export default Wallet;
