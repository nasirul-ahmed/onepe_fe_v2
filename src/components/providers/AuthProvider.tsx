"use client";

import { useEffect, useRef } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Capacitor } from "@capacitor/core";
import { useCurrentUrl } from "@/hooks/useNavigate";
import { loginPath, pageAfterLogin } from "@/lib/links";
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
  const searchParams = useSearchParams();
  const { isAuthenticated, isInitialized, setAuthenticated, setInitialized } = useAuthStore();

  // 1. Cold start: restore from the refresh cookie (web) or secure storage (native), showing the loader meanwhile.
  useEffect(() => {
    let cancelled = false;
    restoreSession()
      // The phone's secure storage can't be read: ask for a login rather than leave the loader up forever.
      .catch((error) => {
        console.error("Could not restore the session", error);
        return false;
      })
      .then((signedIn) => {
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

  // 3. Route guard. A page opened while signed out, for example from a link, is opened after login.
  const isPublicRoute = configuration.publicRoutes.includes(pathname);
  const currentUrl = useCurrentUrl();
  const afterLogin = pageAfterLogin(searchParams);
  const wasSignedInRef = useRef(false);
  useEffect(() => {
    if (!isInitialized) return;
    if (!isAuthenticated && !isPublicRoute) {
      // After signing out, the next person starts at Home.
      router.replace(loginPath(wasSignedInRef.current ? undefined : currentUrl));
    } else if (isAuthenticated && pathname === "/login") {
      router.replace(afterLogin);
    }
    wasSignedInRef.current = isAuthenticated;
  }, [isAuthenticated, isInitialized, isPublicRoute, pathname, currentUrl, afterLogin, router]);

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
