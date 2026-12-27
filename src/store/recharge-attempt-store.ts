import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import { createRequestId } from "@/lib/requestId";

/**
 * The one recharge request that may be open.
 * - submitting: sent, no answer yet
 * - unknown: it ended without a clear answer, so the order may exist and money may be held
 */
export type RechargeAttempt = "idle" | "submitting" | "unknown";

/** What makes two requests the same recharge. Not the price: a retry at a new price is still the same recharge. */
export interface RechargeDetails {
  mobileNumber: string;
  operatorId: string;
  circleId: string;
  planId: string;
}

interface RechargeRequest extends RechargeDetails {
  clientRequestId: string;
}

interface RechargeAttemptState {
  attempt: RechargeAttempt;
  /** The last recharge asked for whose order the user hasn't seen. */
  request: RechargeRequest | null;
  setAttempt: (attempt: RechargeAttempt) => void;
  /**
   * The id to send for this recharge. It stays the same until the order is known, also after a refusal, because the
   * server answers a repeated id with the order it already has. So trying again can't pay twice.
   */
  requestIdFor: (details: RechargeDetails) => string;
  /** The user has seen the order: the same plan for the same number is a new recharge from now on. */
  finish: () => void;
}

export const isSameRecharge = (a: RechargeDetails | null, b: RechargeDetails | null) =>
  !!a &&
  !!b &&
  a.mobileNumber === b.mobileNumber &&
  a.operatorId === b.operatorId &&
  a.circleId === b.circleId &&
  a.planId === b.planId;

/**
 * Kept outside the recharge screens and saved on the device, so going back, changing the plan, reloading or closing
 * the app can't start a second charge.
 */
export const useRechargeAttemptStore = create<RechargeAttemptState>()(
  persist(
    (set, get) => ({
      attempt: "idle",
      request: null,
      setAttempt: (attempt) => set({ attempt }),
      requestIdFor: (details) => {
        const { request } = get();
        if (request && isSameRecharge(request, details)) return request.clientRequestId;
        const clientRequestId = createRequestId();
        set({ request: { ...details, clientRequestId } });
        return clientRequestId;
      },
      finish: () => set({ attempt: "idle", request: null }),
    }),
    {
      name: "mobile-recharge-attempt",
      storage: createJSONStorage(() => localStorage),
      merge: (saved, current) => {
        const { attempt = "idle", request = null } = (saved ?? {}) as Partial<RechargeAttemptState>;
        // A reload or restart lost the answer to a request that was still open.
        return { ...current, request, attempt: attempt === "submitting" ? "unknown" : attempt };
      },
    },
  ),
);
