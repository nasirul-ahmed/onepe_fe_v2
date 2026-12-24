import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { getApiError } from "@/lib/apiError";
import { clearSession } from "@/lib/auth/session";
import { getDeviceSessions, signOutAllDevices, signOutDevice } from "@/services/auth.services";
import { useAuthStore } from "@/store/auth-store";

const QUERY_KEY = ["device-sessions"];
const NOT_FOUND = 404;

/** Signed-in devices: this one first, then the most recently used. Always asks the server on opening. */
export function useDeviceSessions() {
  return useQuery({
    queryKey: QUERY_KEY,
    queryFn: getDeviceSessions,
    staleTime: 0,
    select: (sessions) =>
      [...sessions].sort(
        (a, b) => Number(b.current) - Number(a.current) || Date.parse(b.lastUsedAt) - Date.parse(a.lastUsedAt),
      ),
  });
}

export function useSignOutDevice() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (sessionId: string) => {
      try {
        await signOutDevice(sessionId);
      } catch (error) {
        // Already signed out, for example from another device: that is what the user wanted.
        if (getApiError(error).status !== NOT_FOUND) throw error;
      }
    },
    networkMode: "always", // offline fails at once instead of waiting for a connection
    onSuccess: () => queryClient.invalidateQueries({ queryKey: QUERY_KEY }),
  });
}

/**
 * Signs out every device, this one included. Unlike a normal sign-out it does nothing locally when the server
 * fails: the user would believe the other devices were signed out too.
 */
export function useSignOutAllDevices() {
  const queryClient = useQueryClient();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);
  return useMutation({
    mutationFn: signOutAllDevices,
    networkMode: "always",
    onSuccess: async () => {
      await clearSession();
      queryClient.clear();
      setAuthenticated(false); // AuthProvider then opens the login screen
    },
  });
}
