import { create } from "zustand";
import type { RewardCard } from "@/services/rewards.service";

export const SHEET_TYPES = {
  PLANS_FILTERS: "plans-filters",
  CONTACT_OPTIONS: "contact-options",
  PLAN_DETAILS: "plan-details",
  DEMO_CHECKOUT: "demo-checkout",
} as const;

export const MODAL_TYPES = {
  CONFIRM_ACTION: "confirm-action",
  SHOW_ALL_SERVICES: "show-all-service",
  SCRATCH_CARD: "scratch-card",
} as const;

export type SheetType = (typeof SHEET_TYPES)[keyof typeof SHEET_TYPES];
export type ModalType = (typeof MODAL_TYPES)[keyof typeof MODAL_TYPES];
export interface BaseModalConfig {
  size?: "sm" | "md" | "lg" | "xl" | "2xl";
  title: string;
  showCloseButton?: boolean;
  closeOnOverlayClick?: boolean;
}

export type ModalPayloadMap = {
  [MODAL_TYPES.CONFIRM_ACTION]: BaseModalConfig & {
    message: string;
    confirmLabel: string;
    /** The dialog stays open, busy, until this settles. A rejection shows `errorMessage` and allows a retry. */
    onConfirm: () => Promise<unknown>;
    errorMessage: string;
  };
  [MODAL_TYPES.SHOW_ALL_SERVICES]: BaseModalConfig;
  [MODAL_TYPES.SCRATCH_CARD]: BaseModalConfig & { card: RewardCard };
};

export type ActiveModalState =
  | {
      [K in ModalType]: {
        type: K;
        props: ModalPayloadMap[K];
      };
    }[ModalType]
  | null;

/** A new object each time, so repeating a message shows it again. */
export interface SnackbarState {
  message: string;
  durationMs?: number;
}

interface AppState {
  // BottomSheet related states
  activeSheet: string | null;
  sheetData: Record<string, unknown> | null;

  // Modal related states
  modal: ActiveModalState;
  openModal: <T extends ModalType>(type: T, props: ModalPayloadMap[T]) => void;
  closeModal: () => void;
  /** Closing by the user: X, backdrop, Escape or Android's back button. */
  dismissModal: () => void;
  /** While true the user can't dismiss the dialog, so its result can't be missed. */
  isModalBusy: boolean;
  setModalBusy: (isBusy: boolean) => void;

  snackbar: SnackbarState | null;
  /** Brief feedback that needs no answer. Show errors about a payment inline instead. */
  showSnackbar: (message: string, durationMs?: number) => void;
  hideSnackbar: () => void;

  openSheet: (id: string, data?: Record<string, unknown>) => void;
  closeSheet: () => void;
}

export const useAppStore = create<AppState>()((set) => ({
  activeSheet: null,
  sheetData: null,
  modal: null,
  isModalBusy: false,
  snackbar: null,

  openSheet: (id, data = {}) =>
    set({
      activeSheet: id,
      sheetData: data,
    }),

  closeSheet: () =>
    set({
      activeSheet: null,
      sheetData: null,
    }),

  openModal: (type, props) =>
    set({
      modal: { type, props } as ActiveModalState,
      isModalBusy: false,
    }),

  closeModal: () => set({ modal: null, isModalBusy: false }),
  dismissModal: () => set(({ isModalBusy }) => (isModalBusy ? {} : { modal: null })),
  setModalBusy: (isModalBusy) => set({ isModalBusy }),

  showSnackbar: (message, durationMs) => set({ snackbar: { message, durationMs } }),
  hideSnackbar: () => set({ snackbar: null }),
}));
