"use client";

import Card from "@mui/material/Card";
import { Plus } from "lucide-react";
import ROUTES from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useAuthStore } from "@/store/auth-store";
import Button from "./Button";
import WalletBalance from "./WalletBalance";

/** The Home wallet card. Signed-out visitors get "Log in" from WalletBalance instead of "Add Money". */
export default function Wallet() {
  const { navigate } = useNavigation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <Card className="flex flex-col gap-2 p-4 shadow-elevation-1">
      <WalletBalance />
      {isAuthenticated && (
        <Button
          variant="primary"
          icon={Plus}
          onClick={() => navigate(ROUTES.WALLET_TOPUP.path)}
          className="w-full sm:w-auto sm:self-start"
        >
          Add Money
        </Button>
      )}
    </Card>
  );
}
