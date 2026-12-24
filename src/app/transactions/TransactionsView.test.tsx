import { act, render, screen } from "@testing-library/react";
import { onlineManager, QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { afterEach, expect, it } from "vitest";
import { useRefreshWallet } from "@/hooks/useWallet";
import { mockApi } from "../../../tests/api";
import TransactionsView from "./TransactionsView";

const HISTORY = "POST /wallet/trasaction-history";
const transaction = (id: string, title: string) => ({
  id,
  title,
  amount: 10_000,
  type: "debit",
  status: "pending",
  createdAt: "2026-12-24T10:00:00.000Z",
});
const page = (...items: object[]) => ({ items, totalItems: items.length, totalPages: 1, morePages: false });

let refreshWallet = () => {};
function RefreshHandle() {
  refreshWallet = useRefreshWallet();
  return null;
}

/** The app's own cache time: a list loaded within the last minute counts as up to date. */
function open() {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false, staleTime: 60_000 } } });
  const ui = (isOpen: boolean) => (
    <QueryClientProvider client={queryClient}>
      <RefreshHandle />
      {isOpen && <TransactionsView />}
    </QueryClientProvider>
  );
  const { rerender } = render(ui(true));
  return { leave: () => rerender(ui(false)), comeBack: () => rerender(ui(true)) };
}

afterEach(() => onlineManager.setOnline(true));

it("shows a recharge made since the last visit, although the old list is still cached", async () => {
  let items = [transaction("1", "First recharge")];
  mockApi({ [HISTORY]: () => ({ body: page(...items) }) });
  const { leave, comeBack } = open();
  await screen.findByText("First recharge");
  leave();

  items = [transaction("2", "Second recharge"), ...items];
  act(() => refreshWallet());
  comeBack();
  expect(screen.getByText("Checking for new transactions...")).toBeTruthy();
  await screen.findByText("Second recharge");
});

it("says the list may be old while offline", async () => {
  mockApi({ [HISTORY]: () => ({ body: page(transaction("1", "First recharge")) }) });
  const { leave, comeBack } = open();
  await screen.findByText("First recharge");
  leave();

  onlineManager.setOnline(false);
  act(() => refreshWallet());
  comeBack();
  await screen.findByText(/You're offline\. These may not be your latest/);
});
