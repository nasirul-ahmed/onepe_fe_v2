import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import ServiceView from "@/app/services/ServiceView";
import { useBillAttemptStore } from "@/store/bill-attempt-store";
import { useBillStore } from "@/store/bill-store";
import { mockApi, type Reply } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";

const service = (slug: string, screen = "bill_payment") => ({
  id: slug,
  slug,
  name: slug === "dth" ? "DTH" : "Electricity",
  category: "bill",
  screen,
  billerCategory: slug,
  isPopular: true,
  displayOrder: 1,
});
const BILLER = {
  id: "b1",
  name: "North Power",
  region: "Delhi",
  fields: [
    { name: "customerNumber", label: "Consumer number", pattern: "^\\d{10}$", hint: "10 digits", keyboard: "numeric", maxLength: 10 },
  ],
};
const BILL = {
  quoteId: "q1",
  billerName: "North Power",
  customerNumber: "1234567891",
  customerName: "Asha",
  billNumber: "B1",
  dueDate: "2026-12-30",
  amountMode: "exact",
  amount: 450.5,
  minAmount: 450.5,
  maxAmount: 450.5,
  details: [],
  expiresAt: "2026-12-30T00:00:00Z",
};
const RANGE_BILL = { ...BILL, amountMode: "range", amount: null, minAmount: 50, maxAmount: 1000 };
const PAID = { body: { orderId: "SO_1" } };

function open(url: string, { services = [service("electricity"), service("dth")], bill = BILL as object, pay = [] as (Reply | "offline")[] } = {}) {
  let tries = 0;
  const api = mockApi({
    "GET /app-services": () => ({ body: { services } }),
    "GET /bills/billers": () => ({ body: { billers: [BILLER] } }),
    "GET /wallet/balance": () => ({ body: { availableBalance: 100_000, totalBalance: 100_000, heldBalance: 0 } }),
    "POST /bills/fetch": () => ({ body: bill }),
    "POST /bills/pay": () => pay[tries++],
    "GET /service-orders/SO_1": () => ({
      body: { orderId: "SO_1", status: "SUCCESS", isTerminal: true, amount: 450.5, billerName: "North Power", customerName: "Asha", targetIdentifier: "1234567891", createdAt: "2026-12-27T00:00:00Z" },
    }),
    "GET /rewards": () => ({ body: { items: [], toScratch: 0, wonPaise: 0, rules: { cardDays: 45, yearlyLimitPaise: 200_000 } } }),
  });
  router.open(url);
  renderWithQueries(<ServiceView />);
  return { sent: () => api.requests.filter((r) => r.key === "POST /bills/pay").map((r) => r.body as Record<string, unknown>) };
}
const press = async (name: string | RegExp) => userEvent.click(await screen.findByRole("button", { name }));

async function reachConfirm() {
  await press(/North Power/);
  await userEvent.type(await screen.findByLabelText("Consumer number"), "1234567891");
  await press("Continue");
}

it("pays a bill from choosing the company to the result", async () => {
  const { sent } = open("/services/electricity", { pay: [PAID] });
  await reachConfirm();
  await press("Pay ₹450.50");

  expect(sent()).toEqual([{ quoteId: "q1", amount: 450.5, clientRequestId: expect.any(String) }]);
  await screen.findByText("Payment Successful");
  expect(router.current()).toBe("/services/electricity?step=status&orderId=SO_1");
  expect(screen.getAllByText("North Power").length).toBeGreaterThan(0);
  expect(useBillStore.getState().bill).toBeNull();
});

it("explains a wrong number without asking the company", async () => {
  open("/services/electricity");
  await press(/North Power/);
  await userEvent.type(await screen.findByLabelText("Consumer number"), "123");
  await press("Continue");
  expect((await screen.findByRole("alert")).textContent).toBe("10 digits");
  expect(router.current()).toBe("/services/electricity?step=details");
});

it("lets the user choose an amount only inside the limits", async () => {
  const { sent } = open("/services/dth", { bill: RANGE_BILL, pay: [PAID] });
  await reachConfirm();
  await userEvent.type(await screen.findByLabelText("Amount"), "20");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Pay" }).disabled).toBe(true);
  await press("₹200");
  await press("Pay ₹200");
  expect(sent()[0].amount).toBe(200);
});

it("a double tap pays once", async () => {
  const { sent } = open("/services/electricity", { pay: [PAID, PAID] });
  await reachConfirm();
  const button = await screen.findByRole("button", { name: "Pay ₹450.50" });
  act(() => {
    button.click();
    button.click();
  });
  await screen.findByText("Payment Successful");
  expect(sent()).toHaveLength(1);
});

it("a lost answer can be retried safely, with the same request", async () => {
  const { sent } = open("/services/electricity", { pay: ["offline", PAID] });
  await reachConfirm();
  await press("Pay ₹450.50");
  await screen.findByText(/you won't be charged twice/);
  await press("Try again");
  await screen.findByText("Payment Successful");
  expect(sent()[1]).toEqual(sent()[0]);
  expect(useBillAttemptStore.getState().request).toBeNull();
});

it("after a lost answer, another bill is blocked until the user has checked", async () => {
  useBillAttemptStore.setState({ attempt: "unknown", request: { quoteId: "old", amount: 9, clientRequestId: "x" } });
  open("/services/electricity");
  await reachConfirm();
  await screen.findByText(/so you don't pay twice/);
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Pay ₹450.50" }).disabled).toBe(true);
  await press("I've checked, pay again");
  expect(screen.getByRole<HTMLButtonElement>("button", { name: "Pay ₹450.50" }).disabled).toBe(false);
});

it("an outdated bill is fetched again before it can be paid", async () => {
  open("/services/electricity", { pay: [{ status: 409, body: { code: 18004, message: "Checked too long ago" } }] });
  await reachConfirm();
  await press("Pay ₹450.50");
  await screen.findByText("Checked too long ago");
  // The company's new answer.
  mockApi({ "POST /bills/fetch": () => ({ body: { ...BILL, quoteId: "q2", amount: 500 } }) });
  await press("Check the bill again");
  expect((await screen.findByRole<HTMLButtonElement>("button", { name: "Pay ₹500" })).disabled).toBe(false);
});

it("names the kind of company and finds one by name or state", async () => {
  open("/services/dth");
  await screen.findByText("Select your DTH operator");
  const search = screen.getByPlaceholderText("Search DTH operator");
  await userEvent.type(search, "delhi");
  await screen.findByRole("button", { name: /North Power/ });
  await userEvent.type(search, "x");
  await screen.findByText('No DTH operator matches "delhix".');
});

it("a saved link to a later step starts at the beginning", async () => {
  open("/services/electricity?step=confirm");
  await screen.findByText("Select your electricity board");
  expect(router.current()).toBe("/services/electricity");
});

it("a service added later works at the shared address", async () => {
  open("/services/open?service=broadband", { services: [service("broadband")], pay: [PAID] });
  await screen.findByText("Select your Electricity provider"); // the service's own name
  await reachConfirm();
  await press("Pay ₹450.50");
  await screen.findByText("Payment Successful");
  expect(router.current()).toBe("/services/open?service=broadband&step=status&orderId=SO_1");
});

it("says when a service is off, or needs a newer app", async () => {
  open("/services/rent");
  await screen.findByText("Not available right now");
});
it("asks for an update when the screen is not in this release", async () => {
  open("/services/electricity", { services: [service("electricity", "metro_card")] });
  await screen.findByText("Update OnePe");
});

it("the result of a payment stays visible after its service was switched off", async () => {
  open("/services/electricity?step=status&orderId=SO_1", { services: [] });
  await screen.findByText("Payment Successful");
});
