import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import HistoryListItem from "./HistoryListItem";

const show = (type: "credit" | "debit", status: string) => {
  render(
    <HistoryListItem item={{ id: "1", type, status, amount: 23_900, createdAt: "2026-12-23T10:30:00Z" }} icon={null} />,
  );
  return screen.getByText(/₹239\.00/);
};

it.each([
  ["debit", "completed", "Money out"],
  ["debit", "processing", "Money out"], // the money is already on hold
  ["credit", "completed", "Money in"],
  ["credit", "success", "Money in"],
] as const)("a %s that is %s says %s", (type, status, direction) => {
  expect(show(type, status).textContent).toContain(direction);
});

it.each([
  ["debit", "failed"],
  ["debit", "refunded"],
  ["credit", "failed"],
  ["credit", "pending"],
] as const)("a %s that is %s moved no money, so it has no direction", (type, status) => {
  expect(show(type, status).textContent).toBe("₹239.00");
});

it("says a pending credit still has to be confirmed", () => {
  show("credit", "pending");
  expect(screen.getByText("Awaiting confirmation")).toBeTruthy();
});

it.each(["success", "completed"])("calls a %s transaction Success, like the filter does", (status) => {
  show("credit", status);
  expect(screen.getByText("Success")).toBeTruthy();
});
