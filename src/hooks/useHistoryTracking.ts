"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { ROUTE_PATHS, RouteUtils } from "@/config/routes";
import { useNavigationStore } from "@/store/navigation-store";
import { useCurrentUrl } from "./useNavigate";

/** True when this page load came from a link or typed address, not from a reload or the browser's back button. */
function isNewVisit() {
  const [entry] = performance.getEntriesByType?.("navigation") ?? [];
  return (entry as PerformanceNavigationTiming | undefined)?.type === "navigate";
}

/** Main tabs and login are starting points, however the user got there: nothing is behind them. */
const isStartingPoint = (pathname: string) => RouteUtils.isBottomTab(pathname) || pathname === ROUTE_PATHS.LOGIN;

/** Keeps the navigation store in line with the browser's back and forward buttons. Used once, by `AppLayout`. */
export function useHistoryTracking() {
  const pathname = usePathname();
  const currentUrl = useCurrentUrl();
  /** The current page and the one shown before it. */
  const shownRef = useRef({ current: currentUrl, previous: currentUrl });

  useEffect(() => {
    // What lies behind the page is then another site or an earlier visit.
    if (isNewVisit()) useNavigationStore.getState().clear();

    const handlePopState = () => {
      const { pathname, search } = window.location;
      if (isStartingPoint(pathname)) return; // cleared below
      const query = new URLSearchParams(search).toString();
      const url = query ? `${pathname}?${query}` : pathname;
      // Next may have changed the page before or after this runs.
      const { current, previous } = shownRef.current;
      useNavigationStore.getState().syncTo(url, current === url ? previous : current);
    };
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  useEffect(() => {
    if (shownRef.current.current !== currentUrl) {
      shownRef.current = { current: currentUrl, previous: shownRef.current.current };
    }
    if (isStartingPoint(pathname)) useNavigationStore.getState().clear();
  }, [currentUrl, pathname]);
}
