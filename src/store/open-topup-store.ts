import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

/** Which top-up to ask the server about. Cashfree redirects only carry the gateway's order id. */
export interface TopupReference {
  gatewayOrderId: string;
  topupId?: string;
}

/**
 * What the gateway's checkout reported. Never proof: only the server knows whether money arrived.
 * - paid: it said the payment went through
 * - finished: the user got to the end, result unclear
 * - closed: it was closed early or broke
 */
export type CheckoutEnd = "paid" | "finished" | "closed";

export interface OpenTopup {
  reference: TopupReference;
  /** Missing until the checkout reports back. It never does when the app was closed meanwhile, so anything may have happened. */
  end?: CheckoutEnd;
  amountPaise?: number;
}

interface OpenTopupState {
  openTopup: OpenTopup | null;
  /** For a new order. */
  startTopup: (openTopup: OpenTopup) => void;
  /** Adds what is known by now. Does nothing if a newer top-up has been started. */
  updateTopup: (openTopup: OpenTopup) => void;
  /** Forgets this top-up, not a newer one. */
  endTopup: (reference: TopupReference) => void;
}

const isSame = (a: TopupReference, b: TopupReference) => a.gatewayOrderId === b.gatewayOrderId;

/**
 * The top-up that has an order but no answer yet. Saved on the device, so leaving the screen or closing the app
 * can't hide a payment that may still arrive and invite a second one.
 */
export const useOpenTopupStore = create<OpenTopupState>()(
  persist(
    (set) => ({
      openTopup: null,
      startTopup: (openTopup) => set({ openTopup }),
      updateTopup: (updated) =>
        set(({ openTopup }) =>
          openTopup && !isSame(openTopup.reference, updated.reference) ? {} : { openTopup: updated },
        ),
      endTopup: (reference) =>
        set(({ openTopup }) => (openTopup && isSame(openTopup.reference, reference) ? { openTopup: null } : {})),
    }),
    { name: "open-wallet-topup", storage: createJSONStorage(() => localStorage) },
  ),
);
