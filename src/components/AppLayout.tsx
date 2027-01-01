"use client";

import React, { ReactNode, useCallback } from "react";
import { usePathname } from "next/navigation";
import Header from "./Header";
import Footer from "./Footer";
import SplashScreen from "./SplashScreen";
import { BottomSheet } from "./BottomSheet";
import ModalContainer from "./ModalContainer";
import AppSnackbar from "./AppSnackbar";
import config from "@/config/config.json";
import { ROUTE_PATHS } from "@/config/routes";
import { useAndroidBackHandler } from "@/hooks/useAndroindBackHandler";
import { useAppLinks } from "@/hooks/useAppLinks";
import { useHistoryTracking } from "@/hooks/useHistoryTracking";
import { useNavigation } from "@/hooks/useNavigate";
import { usePageTitle } from "@/hooks/usePageTitle";
import { usePendingInvite } from "@/hooks/usePendingInvite";
import { usePreloadPages } from "@/hooks/usePreloadPages";
import { useSystemBarsTheme } from "@/hooks/useSystemBarsTheme";
import { cn } from "@/lib/utils";
import styles from "@/styles/components/appLayout.module.css";

const SPLASH_SHOWN_KEY = "splash_shown";

const AppLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  // "/" only redirects to Home, so it gets no bars either.
  const showBars = pathname !== "/" && !config.dontShowNavsOn.includes(pathname);
  const [showSplash, setShowSplash] = React.useState(true);
  const { navigate } = useNavigation();

  useHistoryTracking();
  useAndroidBackHandler();
  usePageTitle();
  usePreloadPages();
  useAppLinks();
  usePendingInvite();
  useSystemBarsTheme();

  React.useEffect(() => {
    if (sessionStorage.getItem(SPLASH_SHOWN_KEY)) setShowSplash(false);
    if (pathname === "/") navigate(ROUTE_PATHS.HOME);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on launch
  }, []);

  // Stable, so a re-render doesn't restart the splash timer.
  const handleSplashComplete = useCallback(() => {
    sessionStorage.setItem(SPLASH_SHOWN_KEY, "true");
    setShowSplash(false);
  }, []);

  if (showSplash) {
    return <SplashScreen onComplete={handleSplashComplete} />;
  }

  return (
    <div className={styles.appLayout}>
      {showBars && <Header />}
      <main className={cn(styles.page, !showBars && styles.pageWithoutBars)}>{children}</main>
      {showBars && <Footer />}
      <BottomSheet />
      <ModalContainer />
      <AppSnackbar />
    </div>
  );
};

export default AppLayout;
