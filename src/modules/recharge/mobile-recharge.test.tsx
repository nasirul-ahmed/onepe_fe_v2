import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useRechargeStore } from "@/store/recharge-store";
import { mockApi } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import RechargeModule from "./mobile-recharge";

const INITIATE = "POST /services/mobile-recharge/initiate";
const proceedButton = () => screen.getByRole<HTMLButtonElement>("button", { name: "Proceed to Recharge" });

beforeEach(() => {
  router.open("/services/recharge?step=confirm");
  useRechargeStore.setState({
    selectedContact: { phone: "9876543211", operator: "JIO", circle: "DELHI" },
    selectedPlan: { id: "p1", amount: 399, validity: "56 Days", data: "2GB/day", description: "" } as never,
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

it.each([
  ["the server fails", { status: 500 }],
  ["the connection drops", "offline"],
] as const)("when %s, the recharge may exist, so another one is blocked until the user has checked", async (_, reply) => {
  const api = mockApi({ [INITIATE]: () => reply });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());

  await screen.findByText(/so you don't pay twice/);
  expect(proceedButton().disabled).toBe(true);

  await userEvent.click(screen.getByRole("button", { name: /I've checked/ }));
  expect(proceedButton().disabled).toBe(false);
  expect(api.count(INITIATE)).toBe(1);
});

it("a refused recharge says why and can be tried again", async () => {
  mockApi({ [INITIATE]: () => ({ status: 422, body: { code: 3000, message: "Required: ₹399.00, Available: ₹10.00" } }) });
  renderWithQueries(<RechargeModule />);
  await userEvent.click(proceedButton());

  await screen.findByText(/Available: ₹10\.00/);
  expect(screen.getByRole("button", { name: "Add money" })).toBeTruthy();
  expect(proceedButton().disabled).toBe(false);
});
