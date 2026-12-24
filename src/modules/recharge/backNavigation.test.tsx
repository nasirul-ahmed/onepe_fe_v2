import { act, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import { useHistoryTracking } from "@/hooks/useHistoryTracking";
import { useNavigation } from "@/hooks/useNavigate";
import { useNavigationStore } from "@/store/navigation-store";
import { useRechargeStore } from "@/store/recharge-store";
import { mockApi } from "../../../tests/api";
import { router, usePathname } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import RechargeModule from "./mobile-recharge";
import { RECHARGE_STEPS } from "./steps";

const PLAN = { id: "p1", amount: 399, validity: "56 Days", data: "2GB/day", description: "" };
const CONTACT = { phone: "9876543211", operator: "JIO", circle: "DELHI" };

/** The parts of the app that take part in going back, with links in place of the other screens. */
function TestApp() {
  useHistoryTracking();
  const { navigate, goBack } = useNavigation();
  const isRecharge = usePathname() === RECHARGE_STEPS.details;
  return (
    <>
      <button onClick={goBack}>Go back</button>
      <button onClick={() => navigate(RECHARGE_STEPS.details)}>Open recharge</button>
      <button onClick={() => navigate(RECHARGE_STEPS.plans)}>Open plans</button>
      <button onClick={() => navigate(RECHARGE_STEPS.confirm)}>Open confirm</button>
      {isRecharge && <RechargeModule />}
    </>
  );
}

const arrived = (url: string) => waitFor(() => expect(router.current()).toBe(url));
const tap = (name: string) => userEvent.click(screen.getByRole("button", { name }));

const BACK = {
  "the app's arrow": () => tap("Go back"),
  "the browser's button": async () => act(() => window.history.back()),
};
const backButtons = Object.entries(BACK);

async function openConfirm() {
  mockApi({ "POST /services/mobile-recharge/initiate": () => ({ body: { orderId: "SO_1" } }) });
  renderWithQueries(<TestApp />);
  await tap("Open recharge");
  await arrived(RECHARGE_STEPS.details);
  act(() => useRechargeStore.setState({ selectedContact: CONTACT, selectedPlan: PLAN }));
  await tap("Open plans");
  await arrived(RECHARGE_STEPS.plans);
  await tap("Open confirm");
  await arrived(RECHARGE_STEPS.confirm);
}

it.each(backButtons)("leaves the recharge after Change Plan, with %s", async (_, goBack) => {
  await openConfirm();
  await tap("Change Plan");
  await arrived(RECHARGE_STEPS.plans);
  await goBack();
  await arrived(RECHARGE_STEPS.details);
  await goBack();
  await arrived("/home");
});

it.each(backButtons)("never returns to the payment step after paying, with %s", async (_, goBack) => {
  await openConfirm();
  await tap("Proceed to Recharge");
  await arrived(RECHARGE_STEPS.status("SO_1"));
  await goBack();
  await arrived(RECHARGE_STEPS.details); // the plans step has no number any more and steps aside
  await goBack();
  await arrived("/home");
});

it("goes to Home from a saved confirm link without a plan", async () => {
  useRechargeStore.setState({ selectedContact: null, selectedPlan: null });
  router.open(RECHARGE_STEPS.confirm);
  renderWithQueries(<TestApp />);
  await arrived(RECHARGE_STEPS.details);
  await tap("Go back");
  await arrived("/home");
});

it("the arrow never goes forward after the browser's button", async () => {
  await openConfirm();
  await BACK["the browser's button"]();
  await arrived(RECHARGE_STEPS.plans);
  await BACK["the browser's button"]();
  await arrived(RECHARGE_STEPS.details);
  await tap("Go back");
  await arrived("/home");
});

it("the arrow still works after the browser's forward button", async () => {
  await openConfirm();
  await BACK["the browser's button"]();
  await arrived(RECHARGE_STEPS.plans);
  act(() => window.history.forward());
  await arrived(RECHARGE_STEPS.confirm);
  await tap("Go back");
  await arrived(RECHARGE_STEPS.plans);
});

it("a main tab is a starting point, also when the browser's button leads to it", async () => {
  renderWithQueries(<TestApp />);
  act(() => router.push("/profile")); // two tabs next to each other in the browser history
  await arrived("/profile");
  await BACK["the browser's button"]();
  await arrived("/home");
  expect(useNavigationStore.getState().history).toEqual([]);
});

it("goes back one step on a double tap", async () => {
  await openConfirm();
  act(() => {
    screen.getByRole("button", { name: "Go back" }).click();
    screen.getByRole("button", { name: "Go back" }).click();
  });
  await arrived(RECHARGE_STEPS.plans);
  await new Promise((resolve) => setTimeout(resolve, 50));
  expect(router.current()).toBe(RECHARGE_STEPS.plans);
});
