import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ROUTE_PATHS } from "@/config/routes";

/** Pages one tap away from the tabs. */
const PAGES = [
  ROUTE_PATHS.HOME,
  ROUTE_PATHS.TRANSACTIONS,
  ROUTE_PATHS.SERVICES,
  ROUTE_PATHS.PROFILE,
  ROUTE_PATHS.WALLET_TOPUP,
  ROUTE_PATHS.SEARCH,
  ROUTE_PATHS.NOTIFICATIONS,
  ROUTE_PATHS.REWARDS,
  ROUTE_PATHS.INVITE,
  "/services/recharge",
  "/services/electricity",
];

/** Lets the current page finish its own loading first. */
const START_DELAY_MS = 500;

/**
 * Downloads the main pages before they're tapped. `<Link>` does this by itself, but the app navigates with
 * `router.push`, which doesn't. It runs again on each page because Next drops preloaded pages after a few
 * minutes; pages it still has aren't downloaded twice. The dev server ignores preloading.
 */
export function usePreloadPages() {
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    const timer = setTimeout(() => PAGES.forEach((page) => router.prefetch(page)), START_DELAY_MS);
    return () => clearTimeout(timer);
  }, [router, pathname]);
}
