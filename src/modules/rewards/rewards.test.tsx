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
import RewardRulesView from "./RewardRulesView";
import RewardsView from "./RewardsView";
import { timeLeft } from "./labels";

const inDays = (days: number) => new Date(Date.now() + days * 86_400_000 + 60_000).toISOString();
const HIDDEN = { id: "c1", trigger: "FIRST_RECHARGE", status: "ready", createdAt: "2026-12-27T00:00:00Z", expiresAt: inDays(45), scratchedAt: null, kind: "cash", amountPaise: 500, title: "₹5 cashback", brandName: null, brandLogoUrl: null };
const RULES = { cardDays: 45, yearlyLimitPaise: 200_000 };
const CASH = { ...HIDDEN, status: "opened", scratchedAt: "2026-12-27T01:00:00Z", terms: null, redeemUrl: null, couponCode: null, validUntil: null };
const COUPON = { ...CASH, kind: "brand", amountPaise: 0, title: "₹100 off", brandName: "Test Brand", couponCode: "SAVE100", terms: "Once per person", validUntil: "2027-01-31T00:00:00Z" };
const SCRATCH = "POST /rewards/c1/scratch";

function openRewards(...replies: (Reply | "offline")[]) {
  let tries = 0;
  const api = mockApi({
    "GET /rewards": () => ({ body: { items: [HIDDEN], toScratch: 1, wonPaise: 0, rules: RULES } }),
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
  await screen.findByRole("button", { name: /₹5.*Tap to scratch.*Until/ });
  await press(/Tap to scratch/);
  screen.getByText(/Scratch it before/);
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
const friend = (digits: string, status: string, isLimitReached = false) => ({ name: `••••••${digits}`, joinedAt: "2026-12-27T00:00:00Z", status, rewardPaise: 500, minPaymentPaise: 10_000, payBefore: "2027-01-24T06:00:00Z", isLimitReached });
const MINE = { code: "ABCDEFG", link: "https://x.test/invite?code=ABCDEFG", rewardPaise: 500, monthlyLimit: 20, friendsJoined: 1, earnedPaise: 500, canClaim: false, minPaymentPaise: 10_000, payWindowDays: 28, friends: [friend("1234", "paid")] };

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
  await screen.findByText("Get ₹5 for every friend who starts paying");
  screen.getByText("ABCDEFG");
  screen.getByText("••••••1234");
});

it("says where each friend's reward stands", async () => {
  const friends = [friend("1111", "waiting"), friend("2222", "earned"), friend("3333", "expired"), friend("4444", "not_paid", true), friend("5555", "not_paid"), friend("6666", "refused")];
  mockApi({ "GET /invites/me": () => ({ body: { ...MINE, friends } }) });
  router.open("/invite");
  renderWithQueries(<InviteApp />);
  await screen.findByText("Waiting for a first payment of ₹100 by 24 Jan 2027");
  screen.getByText("Earned. The money is on its way");
  screen.getByText("No payment in time");
  screen.getByText("Your reward limit was reached");
  expect(screen.getAllByText("Not eligible for a reward")).toHaveLength(2);
  expect(screen.queryByText(/^\+₹5/)).toBeNull(); // nothing is shown as paid
});

it("a card that expired meanwhile says so and offers no second try", async () => {
  openRewards({ status: 409, body: { code: 19003, message: "This card has expired." } });
  await press(/Tap to scratch/);
  await press("Reveal without scratching");
  await screen.findByText("This card has expired.");
  expect(screen.queryByText(/prize is safe/)).toBeNull();
  expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
  screen.getByRole("button", { name: "Back to rewards" });
});

it("shows the most urgent card first, and expired cards can't be tapped", async () => {
  const items = [
    { ...HIDDEN, id: "old", status: "expired", amountPaise: 900 },
    { ...HIDDEN, id: "later", amountPaise: 700 },
    { ...HIDDEN, id: "soon", amountPaise: 300, expiresAt: inDays(3) },
  ];
  mockApi({ "GET /rewards": () => ({ body: { items, toScratch: 2, wonPaise: 0, rules: RULES } }) });
  renderWithQueries(<RewardsView />);
  const cards = await screen.findAllByRole("button", { name: /Tap to scratch/ });
  expect(cards.map((card) => card.textContent)).toEqual([
    expect.stringMatching(/₹3.*3 days left/),
    expect.stringMatching(/₹7.*Until/),
  ]);
  screen.getByText("Expired");
});

it("counts down the last week of a card", () => {
  const now = Date.parse("2027-02-01T00:00:00Z");
  expect(timeLeft("2027-02-10T00:00:00Z", now)).toEqual({ text: "Until 10 Feb 2027", isUrgent: false });
  expect(timeLeft("2027-02-08T00:00:00Z", now)).toEqual({ text: "7 days left", isUrgent: true });
  expect(timeLeft("2027-02-02T00:00:00Z", now)).toEqual({ text: "1 day left", isUrgent: true });
  expect(timeLeft("2027-02-01T05:00:00Z", now)).toEqual({ text: "Less than a day left", isUrgent: true });
});

it("explains the rules with the server's limits", async () => {
  mockApi({
    "GET /rewards": () => ({ body: { items: [], toScratch: 0, wonPaise: 0, rules: RULES } }),
    "GET /invites/me": () => ({ body: MINE }),
  });
  renderWithQueries(<RewardRulesView />);
  await screen.findByText(/within 45 days/);
  screen.getByText(/₹100 or more, made within 28 days/);
  screen.getByText(/up to ₹2,000 in rewards/);
});
