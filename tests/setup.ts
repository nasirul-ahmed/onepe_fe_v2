import { cleanup, configure } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { useAppStore } from "@/store/app-store";
import { useAuthStore } from "@/store/auth-store";
import { useBillAttemptStore } from "@/store/bill-attempt-store";
import { useBillStore } from "@/store/bill-store";
import { useInviteStore } from "@/store/invite-store";
import { useOpenTopupStore } from "@/store/open-topup-store";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useNavigationStore } from "@/store/navigation-store";
import { router } from "./navigation";

// The first test of a file also loads its lazy screens, which takes over the default second on a busy machine.
configure({ asyncUtilTimeout: 4000 });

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
  useBillAttemptStore.setState({ attempt: "idle", request: null });
  useBillStore.getState().reset();
  useInviteStore.setState({ pendingCode: null });
  sessionStorage.clear();
  localStorage.clear();
  useAppStore.setState({ activeSheet: null, sheetData: null, modal: null, isModalBusy: false, snackbar: null });
});
