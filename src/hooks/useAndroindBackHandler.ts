"use client";

import { useEffect, useRef } from "react";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { usePathname } from "next/navigation";

import { useAppStore } from "@/store/app-store";
import { useNavigationStore } from "@/store/navigation-store";
import { useNavigation } from "@/hooks/useNavigate";

/** A second back press within this time closes the app. */
const EXIT_CONFIRM_MS = 2000;

export function useAndroidBackHandler() {
  const pathname = usePathname();
  const { goBack } = useNavigation();

  const lastBackPress = useRef(0);

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    const listener = App.addListener("backButton", () => {
      const appStore = useAppStore.getState();

      /**
       * 1. Close active sheet first
       */
      if (appStore.activeSheet) {
        appStore.closeSheet();
        return;
      }

      /**
       * 2. Close active modal
       */
      if (appStore.modal) {
        appStore.dismissModal();
        return;
      }

      /**
       * 3. Navigation stack
       */
      const navStore = useNavigationStore.getState();

      if (navStore.history.length > 0) {
        goBack();
        return;
      }

      /**
       * 4. Home screen
       */
      if (pathname === "/home") {
        const now = Date.now();

        if (now - lastBackPress.current < EXIT_CONFIRM_MS) {
          App.exitApp();
          return;
        }

        lastBackPress.current = now;

        appStore.showSnackbar("Press back again to exit", EXIT_CONFIRM_MS);

        return;
      }

      /**
       * 5. Fallback
       */
      goBack();
    });

    return () => {
      listener.then((l) => l.remove());
    };
  }, [pathname, goBack]);
}
