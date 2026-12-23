"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { useAuthStore } from "@/store/auth-store";
import {
  accessTokenExpiringSoon,
  refreshSession,
  restoreSession,
  SessionEndedError,
} from "@/lib/auth/session";
import Loader from "../Loader";
import configuration from "@/config/config.json";

/**
 * Restores the session before anything renders (the access token lives in memory, so every cold start and reload
 * begins with a refresh), keeps it fresh when the app comes back to the foreground, and guards private routes.
 */
export default function AuthProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const { isAuthenticated, isInitialized, setAuthenticated, setInitialized } = useAuthStore();

  // 1. Cold start: restore from the refresh cookie (web) or secure storage (native), showing the loader meanwhile.
  useEffect(() => {
    let cancelled = false;
    restoreSession().then((signedIn) => {
      if (cancelled) return;
      setAuthenticated(signedIn);
      setInitialized(true);
    });
    return () => {
      cancelled = true;
    };
  }, [setAuthenticated, setInitialized]);

  // 2. Back in the foreground: timers don't run while the app is suspended, so refresh if the token is stale.
  useEffect(() => {
    if (!isAuthenticated) return;
    const onResume = () => {
      if (!accessTokenExpiringSoon()) return;
      refreshSession().catch((error) => {
        if (error instanceof SessionEndedError) setAuthenticated(false);
      });
    };

    if (Capacitor.isNativePlatform()) {
      let remove: (() => void) | undefined;
      import("@capacitor/app").then(({ App }) =>
        App.addListener("appStateChange", ({ isActive }) => isActive && onResume()).then((handle) => {
          remove = () => handle.remove();
        }),
      );
      return () => remove?.();
    }

    const onVisible = () => document.visibilityState === "visible" && onResume();
    document.addEventListener("visibilitychange", onVisible);
    return () => document.removeEventListener("visibilitychange", onVisible);
  }, [isAuthenticated, setAuthenticated]);

  // 3. Route guard.
  const isPublicRoute = configuration.publicRoutes.includes(pathname);
  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated && !isPublicRoute) {
      router.replace("/login");
    } else if (isAuthenticated && pathname === "/login") {
      router.replace("/home");
    }
  }, [isAuthenticated, isInitialized, isPublicRoute, pathname, router]);

  // The loader (not the login screen) while restoring, and instead of flashing a private page before the redirect.
  if (!isInitialized || (!isAuthenticated && !isPublicRoute)) {
    return (
      <div className="flex h-[100dvh] w-full items-center justify-center bg-background">
        <Loader />
      </div>
    );
  }

  return <div className="h-full w-full">{children}</div>;
}
