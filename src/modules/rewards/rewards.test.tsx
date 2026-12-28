import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import AppSnackbar from "@/components/AppSnackbar";
import ModalContainer from "@/components/ModalContainer";
import { usePendingInvite } from "@/hooks/usePendingInvite";
import { useAuthStore } from "@/store/auth-store";
import { useInviteStore } from "@/store/invite-store";
import { mockApi, type Reply } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import InviteView from "./InviteView";
import RewardsView from "./RewardsView";

const HIDDEN = { id: "c1", trigger: "FIRST_RECHARGE", createdAt: "2026-12-27T00:00:00Z", scratchedAt: null };
const CASH = { ...HIDDEN, scratchedAt: "2026-12-27T01:00:00Z", kind: "cash", amountPaise: 500, title: "₹5 cashback", brandName: null, brandLogoUrl: null, terms: null, redeemUrl: null, couponCode: null, validUntil: null };
const COUPON = { ...CASH, kind: "brand", amountPaise: 0, title: "₹100 off", brandName: "Test Brand", couponCode: "SAVE100", terms: "Once per person", validUntil: "2027-01-31T00:00:00Z" };
const SCRATCH = "POST /rewards/c1/scratch";

function openRewards(...replies: (Reply | "offline")[]) {
  let tries = 0;
  const api = mockApi({
    "GET /rewards": () => ({ body: { items: [HIDDEN], toScratch: 1, wonPaise: 0 } }),
    [SCRATCH]: () => replies[tries++],
  });
  renderWithQueries(
    <>
      <RewardsView />
      <ModalContainer />
      <AppSnackbar />
    </>,
  );
  return api;
}
const press = async (name: string | RegExp) => userEvent.click(await screen.findByRole("button", { name }));

it("reveals a cash prize without scratching", async () => {
  openRewards({ body: CASH });
  await press(/Tap to scratch/);
  expect(screen.queryByText("₹5")).toBeNull();
  await press("Reveal without scratching");
  await screen.findByText("Added to your wallet");
  expect(screen.getAllByText("₹5").length).toBeGreaterThan(0);
});

it("shows a brand coupon with its code and terms", async () => {
  openRewards({ body: COUPON });
  await press(/Tap to scratch/);
  await press("Reveal without scratching");
  await screen.findByText("SAVE100");
  screen.getByText("Once per person");
  screen.getByText("Valid until 31 Jan 2027");
  expect(screen.queryByText("Added to your wallet")).toBeNull();
});

it("a card that didn't open can be tried again", async () => {
  const api = openRewards("offline", { body: CASH });
  await press(/Tap to scratch/);
  await press("Reveal without scratching");
  await screen.findByText(/Your\s+prize is safe/);
  await press("Try again");
  await screen.findByText("Added to your wallet");
  expect(api.count(SCRATCH)).toBe(2);
});

function InviteApp() {
  usePendingInvite();
  return (
    <>
      <InviteView />
      <AppSnackbar />
    </>
  );
}
const MINE = { code: "ABCDEFG", link: "https://x.test/invite?code=ABCDEFG", rewardPaise: 500, monthlyLimit: 20, friendsJoined: 1, earnedPaise: 500, canClaim: false, friends: [{ name: "••••••1234", joinedAt: "2026-12-27T00:00:00Z", rewardPaise: 500 }] };

it("keeps the code of an invite link through login and uses it once", async () => {
  let claims: unknown[] = [];
  mockApi({
    "GET /invites/me": () => ({ body: MINE }),
    "POST /invites/claim": (body) => {
      claims = [...claims, body];
      return { body: { claimed: true } };
    },
  });
  useAuthStore.setState({ isAuthenticated: false });
  router.open("/invite?code=hjkmnpq");
  renderWithQueries(<InviteApp />);
  await screen.findByText("A friend invited you to OnePe");
  expect(claims).toEqual([]);

  useAuthStore.setState({ isAuthenticated: true });
  await screen.findByText("Invite accepted. Welcome to OnePe!");
  expect(claims).toEqual([{ code: "HJKMNPQ" }]);
  expect(useInviteStore.getState().pendingCode).toBeNull();
});

it("keeps the code when the server can't be reached, and drops it quietly when the account isn't new", async () => {
  const replies: (Reply | "offline")[] = ["offline", { status: 422, body: { code: 19001, message: "no" } }];
  mockApi({ "GET /invites/me": () => ({ body: MINE }), "POST /invites/claim": () => replies.shift()! });
  useInviteStore.setState({ pendingCode: "HJKMNPQ" });
  const { unmount } = renderWithQueries(<InviteApp />);
  await waitFor(() => expect(replies).toHaveLength(1));
  expect(useInviteStore.getState().pendingCode).toBe("HJKMNPQ");
  unmount();

  renderWithQueries(<InviteApp />);
  await waitFor(() => expect(useInviteStore.getState().pendingCode).toBeNull());
  expect(screen.queryByText(/isn't valid/)).toBeNull();
});

it("shows the user's code, link and friends", async () => {
  mockApi({ "GET /invites/me": () => ({ body: MINE }) });
  router.open("/invite");
  renderWithQueries(<InviteApp />);
  await screen.findByText("Get ₹5 for every friend who joins");
  screen.getByText("ABCDEFG");
  screen.getByText("••••••1234");
});
