"use client";

import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useNavigationStore } from "@/store/navigation-store";
import { RouteUtils } from "@/config/routes";
import React, { useRef } from "react";

export function useNavigation() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { push, clear, history } = useNavigationStore();

  const isNavigating = useRef(false);

  React.useEffect(() => {
    isNavigating.current = false;
  }, [pathname, searchParams]);

  const currentFullUrl = searchParams.toString()
    ? `${pathname}?${searchParams.toString()}`
    : pathname;

  const navigate = (to: string) => {
    if (isNavigating.current) return;

    // Already there: nothing would change, so the lock below would never be released.
    if (to === currentFullUrl) return;

    const resolved = RouteUtils.resolve(to);
    if (!resolved) return;

    // marked as navigating
    isNavigating.current = true;

    const isNavTab = resolved.config.isBottomTabRoute;

    if (isNavTab) {
      clear();
      router.replace(to);
      return;
    }

    if (history[history.length - 1] !== currentFullUrl) {
      push(currentFullUrl);
    }

    router.push(to);
  };

  const goBack = () => {
    if (isNavigating.current) return;

    const { pop } = useNavigationStore.getState();
    let previous = pop();
    while (previous === currentFullUrl) previous = pop();

    // With no history (a deep link or reload) go to the parent page.
    const target = previous ?? RouteUtils.getParentPath(pathname);
    if (target === currentFullUrl) return;

    isNavigating.current = true;
    router.replace(target);
  };

  return { navigate, goBack };
}
