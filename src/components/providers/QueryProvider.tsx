"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useEffect, useState } from "react";
import { useAuthStore } from "@/store/auth-store";
import { useRechargeStore } from "@/store/recharge-store";

export function QueryProvider({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            staleTime: 60 * 1000, // 1 minute
            gcTime: 5 * 60 * 1000, // 5 minutes (formerly cacheTime)
          },
        },
      })
  );

  // However the session ends (sign-out, or the server revoked it), the next user must not see this one's data.
  // Unclear payments are kept on purpose: forgetting them could let the same user pay twice.
  useEffect(
    () =>
      useAuthStore.subscribe((state, previous) => {
        if (!previous.isAuthenticated || state.isAuthenticated) return;
        queryClient.clear();
        useRechargeStore.getState().reset();
      }),
    [queryClient],
  );

  return (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );
}
