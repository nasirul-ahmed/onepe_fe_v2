"use client";

import { useEffect, useState } from "react";
import Card from "@mui/material/Card";
import WalletBalance from "@/components/WalletBalance";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useWalletTopup } from "@/hooks/useWalletTopup";
import { getAmountError } from "@/lib/topupAmount";
import TopupForm from "./TopupForm";
import TopupHistory from "./TopupHistory";
import TopupResultPanel from "./TopupResultPanel";

export default function WalletTopupView() {
  const { navigate } = useNavigation();
  const [amount, setAmount] = useState("");
  const [hasRestarted, setHasRestarted] = useState(false);
  const { topup, confirmByOrder, resumeOpenTopup, phase, outcome, clearOutcome, checkAgain, isChecking } =
    useWalletTopup();

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    // ?amount= pre-fills the input (links from elsewhere in the app).
    const presetAmount = params.get("amount") ?? "";
    if (!getAmountError(presetAmount)) setAmount(presetAmount);

    // Cashfree redirect flows come back here with ?order_id= (backend return_url). Ask the server what happened.
    const orderId = params.get("order_id");
    if (!orderId) {
      resumeOpenTopup();
      return;
    }
    window.history.replaceState(null, "", window.location.pathname); // a refresh must not re-run this
    confirmByOrder(orderId);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, []);

  const restart = () => {
    if (outcome?.result === "success") setAmount("");
    setHasRestarted(true);
    clearOutcome();
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 px-4 pb-6 pt-3">
      <Card className="p-4">
        <WalletBalance />
      </Card>

      <Card className="px-4 py-5">
        {outcome ? (
          <TopupResultPanel
            outcome={outcome}
            onRestart={restart}
            onDone={() => navigate(ROUTE_PATHS.HOME)}
            onCheckAgain={checkAgain}
            isChecking={isChecking}
          />
        ) : (
          <TopupForm
            amount={amount}
            onAmountChange={setAmount}
            onSubmit={topup}
            phase={phase}
            takeFocus={hasRestarted}
          />
        )}
      </Card>

      <TopupHistory />
    </div>
  );
}
