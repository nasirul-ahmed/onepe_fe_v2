import { useEffect } from "react";
import { API_ERROR_CODES, getApiError } from "@/lib/apiError";
import { useAppStore } from "@/store/app-store";
import { useAuthStore } from "@/store/auth-store";
import { useInviteStore } from "@/store/invite-store";
import { useClaimInvite } from "./useRewards";

/** The server refused the code for good. Anything else, such as no connection, is tried again next time. */
const REFUSED = 422;

/** Uses the code from an invite link once the user has signed in. Used once, by `AppLayout`. */
export function usePendingInvite() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const pendingCode = useInviteStore((state) => state.pendingCode);
  const { mutate } = useClaimInvite();

  useEffect(() => {
    if (!isAuthenticated || !pendingCode) return;
    const { forgetCode } = useInviteStore.getState();
    const { showSnackbar } = useAppStore.getState();
    mutate(pendingCode, {
      onSuccess: () => {
        forgetCode();
        showSnackbar("Invite accepted. Welcome to OnePe!");
      },
      onError: (error) => {
        const { status, code } = getApiError(error);
        if (status !== REFUSED) return;
        forgetCode();
        // Someone with an older account who opened a friend's link did nothing wrong: say nothing.
        if (code === API_ERROR_CODES.INVITE_CODE_INVALID) showSnackbar("That invite code isn't valid.");
      },
    });
  }, [isAuthenticated, pendingCode, mutate]);
}
