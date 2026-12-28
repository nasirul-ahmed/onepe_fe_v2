import { create } from "zustand";
import type { Bill, Biller } from "@/services/bills.service";

interface BillState {
  /** The service these choices belong to. */
  service: string | null;
  biller: Biller | null;
  inputs: Record<string, string>;
  bill: Bill | null;
  /** RUPEES, as typed. Only for bills whose amount the user chooses. */
  amount: string;
  chooseBiller: (service: string, biller: Biller) => void;
  setInput: (name: string, value: string) => void;
  setBill: (bill: Bill) => void;
  setAmount: (amount: string) => void;
  reset: () => void;
}

const EMPTY = { service: null, biller: null, inputs: {}, bill: null, amount: "" };

/** The bill being paid. Kept in memory only: it holds a customer's name and numbers. */
export const useBillStore = create<BillState>()((set) => ({
  ...EMPTY,
  chooseBiller: (service, biller) => set({ ...EMPTY, service, biller }),
  setInput: (name, value) => set(({ inputs }) => ({ inputs: { ...inputs, [name]: value }, bill: null })),
  setBill: (bill) => set({ bill, amount: bill.amount === null ? "" : String(bill.amount) }),
  setAmount: (amount) => set({ amount }),
  reset: () => set(EMPTY),
}));
