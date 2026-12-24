import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { FRONTEND_BASE_URL } from "@/config";
import { router } from "../../tests/navigation";
import { useDeepLink } from "./useDeepLink";

const openWindow = vi.fn();
beforeEach(() => {
  openWindow.mockClear();
  vi.stubGlobal("open", openWindow);
});

const follow = (action: string) => {
  const { result } = renderHook(() => useDeepLink());
  act(() => void result.current.handleAction(action));
};

it.each(["/services/recharge?x=1", "deep_link://services/recharge?x=1", `${FRONTEND_BASE_URL}/services/recharge?x=1`])(
  "opens %s inside the app",
  (action) => {
    follow(action);
    expect(router.current()).toBe("/services/recharge?x=1");
    expect(openWindow).not.toHaveBeenCalled();
  },
);

it("opens other sites in a new tab", () => {
  follow("https://example.com/offer");
  expect(openWindow).toHaveBeenCalledWith("https://example.com/offer", "_blank", "noopener,noreferrer");
});

it.each(["javascript:alert(1)", "data:text/html,x", "/no-such-page", "nonsense", ""])("ignores '%s'", (action) => {
  follow(action);
  expect(router.current()).toBe("/home");
  expect(openWindow).not.toHaveBeenCalled();
});
