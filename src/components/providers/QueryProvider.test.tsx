import { act, render } from "@testing-library/react";
import { type QueryClient, useQueryClient } from "@tanstack/react-query";
import { expect, it } from "vitest";
import { useAuthStore } from "@/store/auth-store";
import { useRechargeAttemptStore } from "@/store/recharge-attempt-store";
import { useRechargeStore } from "@/store/recharge-store";
import { QueryProvider } from "./QueryProvider";

it("forgets the user's data when the session ends, but not an unclear payment", () => {
  let queryClient!: QueryClient;
  function Probe() {
    queryClient = useQueryClient();
    return null;
  }
  render(<QueryProvider><Probe /></QueryProvider>);
  queryClient.setQueryData(["wallet", "balance"], { availableBalance: 5_000, heldBalance: 0 });
  useRechargeStore.setState({ selectedContact: { phone: "9876543211" } });
  useRechargeAttemptStore.setState({ attempt: "unknown" });

  act(() => useAuthStore.getState().setAuthenticated(false)); // what a revoked session does

  expect(queryClient.getQueryData(["wallet", "balance"])).toBeUndefined();
  expect(useRechargeStore.getState().selectedContact).toBeNull();
  expect(useRechargeAttemptStore.getState().attempt).toBe("unknown");
});
