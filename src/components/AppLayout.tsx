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
import { useNavigation } from "@/hooks/useNavigate";
import styles from "@/styles/components/appLayout.module.css";

const SPLASH_SHOWN_KEY = "splash_shown";

const AppLayout = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const dontShowNavs = config.dontShowNavsOn.includes(pathname);
  const [showSplash, setShowSplash] = React.useState(true);
  const { navigate } = useNavigation();

  useAndroidBackHandler();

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
    <div className={styles.appLayout} data-auth-page={dontShowNavs}>
      <Header />
      <div className={styles.scrollableContent}>{children}</div>
      <BottomSheet />
      <ModalContainer />
      <AppSnackbar />
      <Footer />
    </div>
  );
};

export default AppLayout;
