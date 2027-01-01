import { renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { useSystemBarsTheme } from "./useSystemBarsTheme";

const mocks = vi.hoisted(() => ({ isNative: true, theme: "dark", setStyle: vi.fn(() => Promise.resolve()) }));

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: () => mocks.isNative },
  SystemBars: { setStyle: mocks.setStyle },
  SystemBarsStyle: { Dark: "DARK", Light: "LIGHT" },
}));
vi.mock("@/hooks/useTheme", () => ({ useTheme: () => ({ theme: mocks.theme }) }));

beforeEach(() => {
  mocks.setStyle.mockClear();
  mocks.isNative = true;
  mocks.theme = "dark";
});

it("follows the app's theme, also when it changes", () => {
  const { rerender } = renderHook(() => useSystemBarsTheme());
  expect(mocks.setStyle).toHaveBeenLastCalledWith({ style: "DARK" });

  mocks.theme = "light";
  rerender();
  expect(mocks.setStyle).toHaveBeenLastCalledWith({ style: "LIGHT" });
});

it("does nothing in a browser", () => {
  mocks.isNative = false;
  renderHook(() => useSystemBarsTheme());
  expect(mocks.setStyle).not.toHaveBeenCalled();
});
