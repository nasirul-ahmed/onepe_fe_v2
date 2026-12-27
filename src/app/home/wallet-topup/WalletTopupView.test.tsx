import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { triggerRazorpayPayment } from "@/lib/payments-gateway/razorpay";
import { useOpenTopupStore } from "@/store/open-topup-store";
import { mockApi } from "../../../../tests/api";
import { renderWithQueries } from "../../../../tests/render";
import WalletTopupView from "./WalletTopupView";

vi.mock("@/lib/payments-gateway/razorpay", () => ({
  loadRazorpay: async () => true,
  triggerRazorpayPayment: vi.fn(),
}));

const INITIATE = "POST /wallet/topup-initiate";
const STATUS = "GET /wallet/topup/T1";
const ORDER = { gateway: "razorpay", topupId: "T1", gatewayOrderId: "O1", amount: 10_000, currency: "INR", key: "k" };
const topup = (status: string) => ({ body: { topupId: "T1", status, isTerminal: status !== "pending", amount: 10_000 } });

beforeEach(() => void vi.mocked(triggerRazorpayPayment).mockResolvedValue("finished"));

/** Opens the screen against a server that answers the order and status requests as given. */
function open(answers: Parameters<typeof mockApi>[0]) {
  const api = mockApi({
    [INITIATE]: () => ({ body: ORDER }),
    "POST /wallet/topup-history": () => ({ body: { items: [], morePages: false } }),
    "GET /wallet/balance": () => ({ body: { availableBalance: 0, heldBalance: 0 } }),
    ...answers,
  });
  renderWithQueries(<WalletTopupView />);
  return api;
}

/** Fills in ₹100 and pays. */
async function pay(answers: Parameters<typeof mockApi>[0]) {
  const api = open(answers);
  await userEvent.type(screen.getByRole("textbox"), "100");
  await userEvent.dblClick(screen.getByRole("button", { name: "Add ₹100" }));
  return api;
}

it("reports a failure once the server says so", async () => {
  vi.mocked(triggerRazorpayPayment).mockResolvedValue("closed");
  await pay({ [STATUS]: () => topup("failed") });
  await screen.findByText("Payment failed");
  expect(screen.queryByText("Money added")).toBeNull();
});

it("doesn't report an earlier failed attempt after the user paid in the same checkout", async () => {
  let checks = 0;
  await pay({ [STATUS]: () => topup(++checks === 1 ? "failed" : "success") });
  await screen.findByText("Money added", undefined, { timeout: 4_000 });
  expect(screen.queryByText("Payment failed")).toBeNull();
});

it("remembers an open top-up until the server decides", async () => {
  let isPaid = false;
  useOpenTopupStore.setState({ openTopup: { reference: { gatewayOrderId: "O1", topupId: "T1" }, end: "paid", amountPaise: 10_000 } });
  const api = open({ [STATUS]: () => topup(isPaid ? "success" : "failed") });

  await screen.findByText("Payment not confirmed yet", undefined, { timeout: 8_000 });
  expect(useOpenTopupStore.getState().openTopup).not.toBeNull();

  isPaid = true;
  await userEvent.click(screen.getByRole("button", { name: "Check again" }));
  await screen.findByText("Money added");
  expect(useOpenTopupStore.getState().openTopup).toBeNull();
  expect(api.count(INITIATE)).toBe(0);
}, 12_000);

it("saves the top-up before the checkout opens", async () => {
  vi.mocked(triggerRazorpayPayment).mockReturnValue(new Promise(() => {}));
  await pay({});
  await screen.findByText("Waiting for payment...");
  expect(useOpenTopupStore.getState().openTopup).toEqual({ reference: { gatewayOrderId: "O1", topupId: "T1" }, amountPaise: 10_000 });
});

it("forgets an open top-up that belongs to another user", async () => {
  useOpenTopupStore.setState({ openTopup: { reference: { gatewayOrderId: "O1", topupId: "T1" } } });
  open({ [STATUS]: () => ({ status: 404 }) });
  await screen.findByRole("button", { name: "Add money" });
  expect(useOpenTopupStore.getState().openTopup).toBeNull();
});

it("is a success when the money arrived although the checkout was closed", async () => {
  vi.mocked(triggerRazorpayPayment).mockResolvedValue("closed");
  await pay({ [STATUS]: () => topup("success") });
  await screen.findByText("Money added");
  expect(screen.getByText("₹100.00")).toBeTruthy();
});

it("creates one order on a double tap, in rupees", async () => {
  const api = await pay({ [STATUS]: () => topup("success") });
  await screen.findByText("Money added");
  expect(api.count(INITIATE)).toBe(1);
  expect(api.requests.find(({ key }) => key === INITIATE)?.body).toEqual({
    amount: 100,
    clientRequestId: expect.any(String),
  });
});

/** The ids sent when the first order request ends with `reply` and the user tries again. */
async function idsOfTwoTries(reply: { status: number } | "offline") {
  let tries = 0;
  const api = await pay({
    [INITIATE]: () => (++tries === 1 ? reply : { body: ORDER }),
    [STATUS]: () => topup("success"),
  });
  await screen.findByText(/You haven't been charged/);
  await userEvent.click(screen.getByRole("button", { name: /try again/i }));
  if (api.count(INITIATE) === 1) await userEvent.click(await screen.findByRole("button", { name: "Add ₹100" }));
  await screen.findByText("Money added");
  return api.requests
    .filter(({ key }) => key === INITIATE)
    .map(({ body }) => (body as { clientRequestId: string }).clientRequestId);
}

it.each(["offline", { status: 503 }] as const)("retries the same top-up when it had no clear answer: %j", async (reply) => {
  const [first, second] = await idsOfTwoTries(reply);
  expect(second).toBe(first);
});

it("starts a new top-up after the gateway refused the first one", async () => {
  const [first, second] = await idsOfTwoTries({ status: 502 });
  expect(second).not.toBe(first);
});

it("never claims a payment failed when the server can't be reached", async () => {
  vi.mocked(triggerRazorpayPayment).mockResolvedValue("closed");
  await pay({ [STATUS]: () => "offline" });
  await screen.findByText("Payment not confirmed yet", undefined, { timeout: 8_000 });
  expect(screen.getByText(/Don't pay again/)).toBeTruthy();
}, 10_000);

it("says nothing was charged when no checkout opened", async () => {
  await pay({ [INITIATE]: () => ({ status: 429, body: { retryAfterSeconds: 120 } }) });
  await screen.findByText(/Try again in 2 minutes/);
  expect(screen.getByText(/You haven't been charged/)).toBeTruthy();
  expect(triggerRazorpayPayment).not.toHaveBeenCalled();
});

it("gives a success time to replace a failed attempt when the checkout's end is unclear", async () => {
  let checks = 0;
  window.history.replaceState(null, "", "?order_id=O1");
  open({ "GET /wallet/topup/by-order/O1": () => topup(++checks === 1 ? "failed" : "success") });
  await screen.findByText("Money added", undefined, { timeout: 4_000 });
  expect(screen.queryByText("Payment failed")).toBeNull();
});

it.each(["pending", "failed"])("the app closed during checkout and the server says %s: keeps the top-up open", async (status) => {
  useOpenTopupStore.setState({ openTopup: { reference: { gatewayOrderId: "O1", topupId: "T1" } } });
  open({ [STATUS]: () => topup(status) });
  await screen.findByText("Payment not confirmed yet", undefined, { timeout: 8_000 });
  expect(useOpenTopupStore.getState().openTopup).not.toBeNull();

  await userEvent.click(screen.getByRole("button", { name: /I've checked/ }));
  expect(useOpenTopupStore.getState().openTopup).toBeNull();
}, 10_000);

it("an older top-up can't replace or clear a newer one", () => {
  const { startTopup, updateTopup, endTopup } = useOpenTopupStore.getState();
  startTopup({ reference: { gatewayOrderId: "O2" } });
  updateTopup({ reference: { gatewayOrderId: "O1" }, end: "paid" });
  endTopup({ gatewayOrderId: "O1" });
  expect(useOpenTopupStore.getState().openTopup).toEqual({ reference: { gatewayOrderId: "O2" } });
});
