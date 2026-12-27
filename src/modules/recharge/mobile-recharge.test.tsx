import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useRechargeStore } from "@/store/recharge-store";
import { mockApi, type Reply } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import RechargeModule from "./mobile-recharge";

const INITIATE = "POST /services/mobile-recharge/initiate";
const PLAN = { id: "p1", amount: 399, validity: "56 Days", data: "2GB/day", description: "" };
const PRICE_CHANGED = { status: 409, body: { code: 10006, message: "New price", currentAmount: 419 } };
const ORDER = { body: { orderId: "SO_1" } };
const proceedButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Proceed to Recharge" });

beforeEach(() => {
  useRechargeAttemptStore.setState({ attempt: "idle", request: null });
  router.open("/services/recharge?step=confirm");
  useRechargeStore.setState({
    selectedContact: { phone: "9876543211", operator: "JIO", circle: "DELHI" },
    selectedPlan: PLAN,
  });
});

it("a double tap starts one recharge", async () => {
  let answer: (reply: { body: object }) => void = () => {};
  const api = mockApi({ [INITIATE]: () => new Promise((resolve) => (answer = resolve)) });
  renderWithQueries(<RechargeModule />);

  // Both clicks land before React has rendered the disabled button.
  act(() => {
    proceedButton().click();
    proceedButton().click();
  });
  await screen.findByText("Starting recharge...");
  await act(async () => answer({ body: { orderId: "SO_1" } }));

  expect(api.count(INITIATE)).toBe(1);
  expect(router.current()).toBe("/services/recharge?step=recharge-status&orderId=SO_1");
});

it("can't be started again while the status screen is still opening", async () => {
  let finishOpening = () => {};
  vi.spyOn(router, "replace").mockImplementationOnce((to) => {
    finishOpening = () => router.open(to);
  });
  const api = mockApi({ [INITIATE]: () => ({ body: { orderId: "SO_1" } }) });
  renderWithQueries(<RechargeModule />);

  await userEvent.click(proceedButton());
  await vi.waitFor(() => expect(router.replace).toHaveBeenCalled());
  const button = screen.getByRole<HTMLButtonElement>("button", { name: "Starting recharge..." });
  expect(button.disabled).toBe(true);

  act(() => finishOpening());
  expect(useRechargeAttemptStore.getState().attempt).toBe("idle");
  expect(api.count(INITIATE)).toBe(1);
});

/** Answers each try with the next reply, and returns what the app sent. */
function answerInTurn(...replies: (Reply | "offline")[]) {
  let tries = 0;
  const api = mockApi({ [INITIATE]: () => replies[tries++] });
  return () => api.requests.filter(({ key }) => key === INITIATE).map(({ body }) => body as Record<string, unknown>);
}
const pressButton = async (name: string | RegExp) => userEvent.click(await screen.findByRole("button", { name }));

it("sends the price the user saw and an id for this recharge", async () => {
  const sent = answerInTurn(ORDER);
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  expect(sent()).toEqual([
    {
      mobileNumber: "9876543211",
      operatorId: "JIO",
      circleId: "DELHI",
      planId: "p1",
      expectedAmount: 399,
      clientRequestId: expect.any(String),
    },
  ]);
});

it.each([
  ["the server fails", { status: 500 }],
  ["the connection drops", "offline"],
] as const)("when %s, trying again sends the same recharge, so it can't be paid twice", async (_, reply) => {
  const sent = answerInTurn(reply, ORDER);
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());

  await screen.findByText(/you won't be charged twice/);
  expect(proceedButton().disabled).toBe(true);
  await pressButton("Try again");

  expect(sent()).toHaveLength(2);
  expect(sent()[1]).toEqual(sent()[0]);
  expect(router.current()).toBe("/services/recharge?step=recharge-status&orderId=SO_1");
  expect(useRechargeAttemptStore.getState().request).toBeNull(); // the next recharge is a new one
});

it.each([401, 429])("a retry refused with %i leaves the first try unclear", async (status) => {
  answerInTurn("offline", { status });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  await pressButton("Try again");
  await screen.findByRole("button", { name: "Try again" });
  expect(useRechargeAttemptStore.getState().attempt).toBe("unknown");
});

it("after an unclear recharge, a different one is blocked until the user has checked", async () => {
  const sent = answerInTurn("offline", ORDER);
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  await screen.findByRole("button", { name: "Try again" });

  act(() => useRechargeStore.setState({ selectedPlan: { ...PLAN, id: "p2" } }));
  await screen.findByText(/so you don't pay twice/);
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  expect(proceedButton().disabled).toBe(true);

  await pressButton(/I've checked/);
  await userEvent.click(proceedButton());
  expect(sent()[1].planId).toBe("p2");
  expect(sent()[1].clientRequestId).not.toBe(sent()[0].clientRequestId);
});

it("doesn't pass off an old recharge as the new one", async () => {
  const madeAt = new Date(Date.now() - 30 * 24 * 60 * 60_000).toISOString();
  const sent = answerInTurn("offline", { body: { orderId: "SO_OLD", madeAt } }, ORDER);
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  await pressButton("Try again");

  await screen.findByText(/You already made this recharge on/);
  expect(router.current()).toBe("/services/recharge?step=confirm");

  await pressButton("Recharge again");
  expect(sent()[2].clientRequestId).not.toBe(sent()[0].clientRequestId);
  expect(router.current()).toBe("/services/recharge?step=recharge-status&orderId=SO_1");
});

it("opens the order straight away when the first try made it a moment ago", async () => {
  answerInTurn("offline", { body: { orderId: "SO_1", madeAt: new Date().toISOString() } });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  await pressButton("Try again");
  expect(router.current()).toBe("/services/recharge?step=recharge-status&orderId=SO_1");
});

it("shows a changed price and charges it only after the user agrees", async () => {
  const sent = answerInTurn(PRICE_CHANGED, ORDER);
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());

  await screen.findByText("Old price ₹399, new price ₹419");
  expect(proceedButton().disabled).toBe(true);
  expect(sent()).toHaveLength(1);

  await pressButton("Recharge for ₹419");
  expect(sent()[1].expectedAmount).toBe(419);
  expect(router.current()).toBe("/services/recharge?step=recharge-status&orderId=SO_1");
});

it("sends the user back to the plans when the plan is no longer sold", async () => {
  answerInTurn({ status: 409, body: { code: 10007, message: "Gone" } });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());
  await screen.findByText(/no longer available/);
  await pressButton("Choose another plan");
  expect(router.current()).toBe("/services/recharge?step=plans");
});

it("a refused recharge says why and can be tried again", async () => {
  mockApi({ [INITIATE]: () => ({ status: 422, body: { code: 3000, message: "Required: ₹399.00, Available: ₹10.00" } }) });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());

  await screen.findByText(/Available: ₹10\.00/);
  expect(screen.getByRole("button", { name: "Add money" })).toBeTruthy();
  expect(proceedButton().disabled).toBe(false);
});
