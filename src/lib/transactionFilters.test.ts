import { describe, expect, it } from "vitest";
import type { TransactionItem, TransactionStatus } from "@/types/transaction";
import { filterTransactions } from "./transactionFilters";

const transaction = (id: string, status: TransactionStatus, details: Partial<TransactionItem> = {}) =>
  ({ id, status, amount: 10_000, description: "Wallet top-up", reference: null, ...details }) as TransactionItem;

const ITEMS = [
  transaction("done", "completed", { amount: 123_900, description: "Mobile recharge for 9876543211" }),
  transaction("held", "processing", { description: null }),
  transaction("waiting", "pending"),
  transaction("failed", "failed"),
  transaction("cancelled", "cancelled"),
  transaction("refunded", "refunded", { reference: "SO_77" }),
];
const ids = (...args: [Parameters<typeof filterTransactions>[1], string]) =>
  filterTransactions(ITEMS, ...args).map(({ id }) => id);

describe("filterTransactions", () => {
  it("lists everything without a filter, also entries without a description", () =>
    expect(ids("all", " ")).toHaveLength(ITEMS.length));

  it("groups statuses the way users see them", () => {
    expect(ids("success", "")).toEqual(["done"]);
    expect(ids("pending", "")).toEqual(["held", "waiting"]);
    expect(ids("failed", "")).toEqual(["failed", "cancelled", "refunded"]);
  });

  it.each(["1239", "1,239.00", "₹1,239", "RECHARGE", "9876543211"])("finds the recharge by '%s'", (search) =>
    expect(ids("all", search)).toEqual(["done"]),
  );

  it("finds by reference, and combines search with status", () => {
    expect(ids("all", "so_77")).toEqual(["refunded"]);
    expect(ids("success", "so_77")).toEqual([]);
  });
});
