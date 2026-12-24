import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/**
 * The one recharge request that may be open.
 * - submitting: sent, no answer yet
 * - unknown: it ended without a clear answer, so the order may exist and money may be held
 */
export type RechargeAttempt = "idle" | "submitting" | "unknown";

interface RechargeAttemptState {
  attempt: RechargeAttempt;
  setAttempt: (attempt: RechargeAttempt) => void;
}

/**
 * Kept outside the recharge screens and saved on the device, so going back, changing the plan, reloading or closing
 * the app can't start a second charge. It only guards the UI: the backend needs an idempotency key (M11.2).
 */
export const useRechargeAttemptStore = create<RechargeAttemptState>()(
  persist(
    (set) => ({
      attempt: "idle",
      setAttempt: (attempt) => set({ attempt }),
    }),
    {
      name: "mobile-recharge-attempt",
      storage: createJSONStorage(() => localStorage),
      merge: (saved, current) => {
        const attempt = (saved as Partial<RechargeAttemptState> | undefined)?.attempt ?? "idle";
        // A reload or restart lost the answer to a request that was still open.
        return { ...current, attempt: attempt === "submitting" ? "unknown" : attempt };
      },
    },
  ),
);
