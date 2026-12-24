"use client";

import { useEffect } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { RouteUtils } from "@/config/routes";
import { getPagesBehind, useNavigationStore } from "@/store/navigation-store";

interface NavigateOptions {
  /**
   * The new page takes the current one's place, so Back doesn't return to it. For redirects and finished steps: a
   * redirect that stays in the history sends the user forward again on every Back.
   */
  replace?: boolean;
}

/** Taps are ignored while a page is opening, for at most this long in case it never opens. */
const MAX_OPENING_MS = 2000;

/** The page being opened. Shared by all components, so taps in two places can't both navigate. */
let opening: { url: string; until: number } | null = null;

const isOpening = () => !!opening && Date.now() < opening.until;
const setOpening = (url: string) => {
  opening = { url, until: Date.now() + MAX_OPENING_MS };
};

/** The current page as one string, the way it is stored in the navigation history. */
export function useCurrentUrl() {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  return query ? `${pathname}?${query}` : pathname;
}

export function useNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const currentUrl = useCurrentUrl();

  useEffect(() => {
    if (opening?.url === currentUrl) opening = null;
  }, [currentUrl]);

  const navigate = (to: string, { replace = false }: NavigateOptions = {}) => {
    if (to === currentUrl) return;
    // A redirect may interrupt another page change, but not repeat the one that is running.
    if (isOpening() && (!replace || opening?.url === to)) return;

    const route = RouteUtils.resolve(to)?.config;
    if (!route) return;

    const { push, clear } = useNavigationStore.getState();
    const pagesBehind = getPagesBehind(currentUrl);
    setOpening(to);

    // Already behind us: go back to it. Opening it again would put this page behind it, and Back would go in circles.
    const index = pagesBehind.lastIndexOf(to);
    if (index !== -1) {
      window.history.go(index - pagesBehind.length);
      return;
    }

    if (route.isBottomTabRoute) {
      clear();
      router.replace(to);
    } else if (replace) {
      router.replace(to);
    } else {
      push(currentUrl);
      router.push(to);
    }
  };

  const goBack = () => {
    if (isOpening()) return;

    const previous = getPagesBehind(currentUrl).at(-1);
    if (previous) {
      setOpening(previous);
      router.back();
      return;
    }

    // Opened from a link: there is nothing behind it, so go to the parent page.
    const parent = RouteUtils.getParentPath(pathname);
    if (parent === currentUrl) return;
    setOpening(parent);
    router.replace(parent);
  };

  return { navigate, goBack };
}
