import { render, waitFor } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import * as session from "@/lib/auth/session";
import { useAuthStore } from "@/store/auth-store";
import AuthProvider from "./AuthProvider";

it("stops loading and signs out when the session can't be restored", async () => {
  useAuthStore.setState({ isAuthenticated: false, isInitialized: false });
  vi.spyOn(console, "error").mockImplementation(() => {});
  vi.spyOn(session, "restoreSession").mockRejectedValue(new Error("Keystore unavailable"));

  render(<AuthProvider>page</AuthProvider>);

  await waitFor(() => expect(useAuthStore.getState().isInitialized).toBe(true));
  expect(useAuthStore.getState().isAuthenticated).toBe(false);
});
