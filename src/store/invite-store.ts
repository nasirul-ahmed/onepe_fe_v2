import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const INVITE_CODE = /^[A-Z0-9]{7}$/;

interface InviteState {
  /** The code from an invite link, kept until the new user has signed in. */
  pendingCode: string | null;
  /** Ignores text that can't be a code. */
  keepCode: (code: string | null) => void;
  forgetCode: () => void;
}

export const toInviteCode = (text: string | null) => {
  const code = text?.trim().toUpperCase() ?? "";
  return INVITE_CODE.test(code) ? code : null;
};

export const useInviteStore = create<InviteState>()(
  persist(
    (set) => ({
      pendingCode: null,
      keepCode: (text) => {
        const code = toInviteCode(text);
        if (code) set({ pendingCode: code });
      },
      forgetCode: () => set({ pendingCode: null }),
    }),
    { name: "pending-invite", storage: createJSONStorage(() => localStorage) },
  ),
);
