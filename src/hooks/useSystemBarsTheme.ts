import { useEffect } from "react";
import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { useTheme } from "@/hooks/useTheme";

/**
 * Keeps the phone's clock, battery and gesture bar readable on our header and bottom bar.
 * On its own the phone follows its own dark setting, which can differ from the app's. Used once, by `AppLayout`.
 */
export function useSystemBarsTheme() {
  const { theme } = useTheme();

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // `Dark` means a dark background, so light icons.
    const style = theme === "dark" ? SystemBarsStyle.Dark : SystemBarsStyle.Light;
    // Only cosmetic: if the phone refuses, the app carries on.
    SystemBars.setStyle({ style }).catch(() => {});
  }, [theme]);
}
