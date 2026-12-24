import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { useAuthStore } from "@/store/auth-store";
import { mockApi } from "../../tests/api";
import { renderWithQueries } from "../../tests/render";
import WalletBalance from "./WalletBalance";

const BALANCE = "GET /wallet/balance";
const refresh = () => userEvent.click(screen.getByRole("button", { name: "Refresh Balance" }));

it("never shows a balance that failed to load as zero, and recovers", async () => {
  let isDown = true;
  mockApi({ [BALANCE]: () => (isDown ? { status: 500 } : { body: { availableBalance: 1_234_550, heldBalance: 0 } }) });
  renderWithQueries(<WalletBalance />);

  await screen.findByText("Couldn't load your balance.");
  expect(screen.queryByText(/0\.00/)).toBeNull();

  isDown = false;
  await refresh();
  await screen.findByText("₹12,345.50");
});

it("keeps the last balance when a refresh fails, and says so", async () => {
  let isDown = false;
  mockApi({ [BALANCE]: () => (isDown ? "offline" : { body: { availableBalance: 5_000, heldBalance: 0 } }) });
  renderWithQueries(<WalletBalance />);
  await screen.findByText("₹50.00");

  isDown = true;
  await refresh();
  await screen.findByText(/last known balance/);
  expect(screen.getByText("₹50.00")).toBeTruthy();
});

it("shows a real zero balance, and money on hold", async () => {
  mockApi({ [BALANCE]: () => ({ body: { availableBalance: 0, heldBalance: 39_900 } }) });
  renderWithQueries(<WalletBalance />);
  await screen.findByText("₹0.00");
  expect(screen.getByRole("status").textContent).toContain("₹399.00 more is on hold");
});

it("asks for nothing when signed out", async () => {
  useAuthStore.setState({ isAuthenticated: false });
  const api = mockApi({});
  renderWithQueries(<WalletBalance />);
  await waitFor(() => expect(screen.getByText("Log in to see your balance.")).toBeTruthy());
  expect(api.requests).toEqual([]);
});
