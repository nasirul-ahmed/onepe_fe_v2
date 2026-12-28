import { expect, it } from "vitest";
import { FRONTEND_BASE_URL } from "@/config";
import { loginPath, pageAfterLogin, toAppPath } from "./links";

it.each([
  ["/services/recharge?x=1", "/services/recharge?x=1"],
  ["onepe://invite?code=ABCDEFG", "/invite?code=ABCDEFG"],
  ["deep_link://rewards", "/rewards"],
  [`${FRONTEND_BASE_URL}/services/dth/`, "/services/dth"],
  // Added in the CMS after this release: the export has no page of its own for it.
  ["/services/broadband", "/services/open?service=broadband"],
  ["/services/open?service=broadband", "/services/open?service=broadband"],
])("%s opens %s", (link, path) => {
  expect(toAppPath(link)).toBe(path);
});

it.each(["https://example.com/rewards", "//example.com/rewards", "javascript:alert(1)", "/no-such-page", "rewards", ""])(
  "'%s' is not a page of the app",
  (link) => expect(toAppPath(link)).toBeNull(),
);

it("login returns to the wanted page, but never leaves the app", () => {
  const after = (path: string) => pageAfterLogin(new URLSearchParams(path.split("?")[1]));
  expect(after(loginPath("/services/dth?step=details"))).toBe("/services/dth?step=details");
  expect(loginPath("/home")).toBe("/login");
  expect(after("/login")).toBe("/home");
  expect(after("/login?next=https://example.com")).toBe("/home");
  expect(after("/login?next=//example.com")).toBe("/home");
  expect(after("/login?next=/login")).toBe("/home");
});
