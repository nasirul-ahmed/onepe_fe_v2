import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import Header from "@/components/Header";
import { RECHARGE_STEPS } from "@/modules/recharge/steps";
import { useAuthStore } from "@/store/auth-store";
import { mockApi } from "../../../tests/api";
import { router } from "../../../tests/navigation";
import { renderWithQueries } from "../../../tests/render";
import NotificationsView from "./NotificationsView";

const LIST = "GET /notifications";
const UNREAD = "GET /notifications/unread-count";
const READ = "POST /notifications/read";

const notification = (id: string, extra: object = {}) => ({
  id,
  category: "wallet",
  title: `Title ${id}`,
  content: `Content ${id}`,
  order: null,
  isRead: true,
  createdAt: "2026-12-24T10:00:00.000Z",
  ...extra,
});
const page = (...items: object[]) => ({
  body: { items, totalItems: items.length, totalPages: 1, morePages: false },
});

it("marks everything on screen as read once, and still shows what was new", async () => {
  const api = mockApi({
    [LIST]: () => page(notification("3", { isRead: false }), notification("2", { isRead: false }), notification("1")),
    [READ]: () => ({ body: { unread: 0 } }),
  });
  renderWithQueries(<NotificationsView />);

  await screen.findByText("Title 3");
  await waitFor(() => expect(api.count(READ)).toBe(1));
  expect(api.requests.find(({ key }) => key === READ)?.body).toEqual({ upToId: "3" });
  expect(screen.getAllByText("New")).toHaveLength(2);
});

it("has nothing to mark when all are read", async () => {
  const api = mockApi({ [LIST]: () => page(notification("1")) });
  renderWithQueries(<NotificationsView />);
  await screen.findByText("Title 1");
  expect(api.count(READ)).toBe(0);
  expect(screen.queryByText("New")).toBeNull();
});

it.each([
  ["a recharge opens its status", { order: { id: "SO_1", serviceType: "MOBILE_RECHARGE" } }, RECHARGE_STEPS.status("SO_1")],
  ["a top-up opens History", {}, "/transactions"],
])("%s", async (_, extra, path) => {
  mockApi({ [LIST]: () => page(notification("1", extra)) });
  router.open("/notifications");
  renderWithQueries(<NotificationsView />);
  await userEvent.click(await screen.findByRole("button", { name: /Title 1/ }));
  await waitFor(() => expect(router.current()).toBe(path));
});

it("says when there are none", async () => {
  mockApi({ [LIST]: () => page() });
  renderWithQueries(<NotificationsView />);
  await screen.findByText("No notifications");
});

it("a failed request is an error, not an empty page, and can be tried again", async () => {
  let works = false;
  mockApi({ [LIST]: () => (works ? page(notification("1")) : { status: 500 }) });
  renderWithQueries(<NotificationsView />);
  await screen.findByText("Couldn't load your notifications.");
  expect(screen.queryByText("No notifications")).toBeNull();

  works = true;
  await userEvent.click(screen.getByRole("button", { name: "Try again" }));
  await screen.findByText("Title 1");
});

it("the bell says how many are new, and asks nothing for a visitor", async () => {
  const api = mockApi({ [UNREAD]: () => ({ body: { unread: 2 } }) });
  const { unmount } = renderWithQueries(<Header />);
  await screen.findByRole("button", { name: "Notifications, 2 new" });
  unmount();

  useAuthStore.setState({ isAuthenticated: false });
  renderWithQueries(<Header />);
  expect(screen.getByRole("button", { name: "Notifications" })).toBeTruthy();
  expect(api.count(UNREAD)).toBe(1);
});
