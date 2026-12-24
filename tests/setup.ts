import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { useAppStore } from "@/store/app-store";
import { useAuthStore } from "@/store/auth-store";
import { useOpenTopupStore } from "@/store/open-topup-store";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useNavigationStore } from "@/store/navigation-store";
import { router } from "./navigation";

vi.mock("next/navigation", () => import("./navigation"));

// Browser features jsdom doesn't have.
class IntersectionObserverStub {
  observe() {}
  disconnect() {}
}
vi.stubGlobal("IntersectionObserver", IntersectionObserverStub);
Element.prototype.scrollIntoView = () => {};

beforeEach(() => {
  router.open("/home");
  useAuthStore.setState({ isAuthenticated: true, isInitialized: true });
});

afterEach(() => {
  useNavigationStore.getState().clear();
  cleanup();
  useOpenTopupStore.setState({ openTopup: null });
  useRechargeAttemptStore.setState({ attempt: "idle" });
  sessionStorage.clear();
  localStorage.clear();
  useAppStore.setState({ activeSheet: null, sheetData: null, modal: null, isModalBusy: false, snackbar: null });
});
