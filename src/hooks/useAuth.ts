"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  getProfile,
  logoutApi,
  requestOtp,
  verifyOtp,
} from "@/services/auth.services";
import { useAuthStore } from "@/store/auth-store";
import { User } from "@/types/user";
import { AxiosResponse } from "axios";
import { clearSession, startSession } from "@/lib/auth/session";

interface VerifyOtpResponse {
  accessToken: string;
  /** Native apps only; the web gets an httpOnly cookie instead. */
  refreshToken?: string;
  user: User;
}

export function useRequestOtp() {
  return useMutation({
    mutationFn: (phone: string) => requestOtp(phone),
    // By default React Query waits for a connection, leaving a spinner instead of an error.
    networkMode: "always",
  });
}

export function useVerifyOtp() {
  const queryClient = useQueryClient();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  return useMutation({
    mutationFn: ({ phone, otp }: { phone: string; otp: string }) =>
      verifyOtp(phone, otp),
    networkMode: "always",
    onSuccess: async (response: AxiosResponse<VerifyOtpResponse>) => {
      const { accessToken, refreshToken, user } = response.data;

      await startSession(accessToken, refreshToken);

      // Update store and sync React Query cache
      setAuthenticated(true);
      queryClient.setQueryData(["user", "profile"], user);
    },
  });
}

// Query: Get user profile
export function useUserProfile() {
  return useQuery({
    queryKey: ["user", "profile"],
    queryFn: async () => {
      try {
        const user = await getProfile();
        return user;
      } catch (error) {
        throw error;
      }
    },
    staleTime: 10 * 60 * 1000, // 10 minutes
    gcTime: 30 * 60 * 1000, // 30 minutes
    retry: 1,
  });
}

// Mutation: Logout
export function useLogout() {
  const queryClient = useQueryClient();
  const setAuthenticated = useAuthStore((state) => state.setAuthenticated);

  return useMutation({
    // Tell the server first: it revokes this session, which needs the access token still in memory.
    mutationFn: logoutApi,
    networkMode: "always",
    // Signed out locally whatever the server said: offline, the session still ends when revoked from another device
    // or when it expires. Never leave the user "signed in" because the logout call failed.
    onSettled: async () => {
      await clearSession();
      queryClient.clear();
      setAuthenticated(false);
    },
  });
}
