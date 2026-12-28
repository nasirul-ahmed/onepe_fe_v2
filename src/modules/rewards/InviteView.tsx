"use client";

import { useEffect } from "react";
import { UserPlus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import Button from "@/components/Button";
import MessagePage from "@/components/MessagePage";
import { useNavigation } from "@/hooks/useNavigate";
import { ROUTE_PATHS } from "@/config/routes";
import { loginPath } from "@/lib/links";
import { useAuthStore } from "@/store/auth-store";
import { toInviteCode, useInviteStore } from "@/store/invite-store";
import MyInvites from "./MyInvites";

/** The page behind every invite link. New users see who sent them here; signed-in users see their own invites. */
export default function InviteView() {
  const { navigate } = useNavigation();
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const keepCode = useInviteStore((state) => state.keepCode);
  const code = toInviteCode(useSearchParams().get("code"));

  useEffect(() => keepCode(code), [keepCode, code]);

  if (isAuthenticated) return <MyInvites />;
  return (
    <MessagePage
      icon={UserPlus}
      title={code ? "A friend invited you to OnePe" : "Invite friends to OnePe"}
      message={
        code
          ? `Recharge your mobile, pay bills and win rewards. We'll use invite code ${code} when you join.`
          : "Log in to get your own invite link."
      }
      action={
        <>
          <Button variant="primary" size="lg" onClick={() => navigate(loginPath(code ? undefined : ROUTE_PATHS.INVITE))}>
            {code ? "Join OnePe" : "Log in"}
          </Button>
          {code && <Button onClick={() => navigate(ROUTE_PATHS.HOME)}>Look around first</Button>}
        </>
      }
    />
  );
}
