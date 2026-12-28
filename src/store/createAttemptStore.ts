import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { createRequestId } from "@/lib/requestId";

/**
 * The one payment request that may be open.
 * - submitting: sent, no answer yet
 * - unknown: it ended without a clear answer, so the order may exist and money may be held
 */
export type PaymentAttempt = "idle" | "submitting" | "unknown";

export interface PaymentAttemptState<Details> {
  attempt: PaymentAttempt;
  /** The last payment asked for whose order the user hasn't seen. */
  request: (Details & { clientRequestId: string }) | null;
  setAttempt: (attempt: PaymentAttempt) => void;
  /**
   * The id to send for this payment. It stays the same until the order is known, also after a refusal, because the
   * server answers a repeated id with the order it already has. So trying again can't pay twice.
   */
  requestIdFor: (details: Details) => string;
  /** The user has seen the order: the same details are a new payment from now on. */
  finish: () => void;
}

/**
 * Remembers one kind of payment (`name` is its storage key). Kept outside the screens and saved on the device, so
 * going back, changing something, reloading or closing the app can't start a second charge.
 *
 * `keys` are the details that make two requests the same payment.
 */
export function createAttemptStore<Details extends object>(name: string, keys: (keyof Details)[]) {
  const isSame = (a: Details | null, b: Details | null) => !!a && !!b && keys.every((key) => a[key] === b[key]);

  const useStore = create<PaymentAttemptState<Details>>()(
    persist(
      (set, get) => ({
        attempt: "idle",
        request: null,
        setAttempt: (attempt) => set({ attempt }),
        requestIdFor: (details) => {
          const { request } = get();
          if (request && isSame(request, details)) return request.clientRequestId;
          const clientRequestId = createRequestId();
          set({ request: { ...details, clientRequestId } });
          return clientRequestId;
        },
        finish: () => set({ attempt: "idle", request: null }),
      }),
      {
        name,
        storage: createJSONStorage(() => localStorage),
        merge: (saved, current) => {
          const { attempt = "idle", request = null } = (saved ?? {}) as Partial<PaymentAttemptState<Details>>;
          // A reload or restart lost the answer to a request that was still open.
          return { ...current, request, attempt: attempt === "submitting" ? "unknown" : attempt };
        },
      },
    ),
  );
  return Object.assign(useStore, { isSame });
}

export type AttemptStore<Details extends object> = ReturnType<typeof createAttemptStore<Details>>;
