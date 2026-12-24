"use client";

import { useEffect } from "react";
import styles from "@/styles/components/splashScreen.module.css";

/** Long enough to read the brand, short enough not to delay a ready app. */
const SPLASH_DURATION_MS = 1200;

/** Brand screen shown once per session. It never navigates, so deep links open the page they point to. */
export default function SplashScreen({ onComplete }: { onComplete: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onComplete, SPLASH_DURATION_MS);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <div className={styles.splash}>
      <span className={styles.mark} aria-hidden="true">
        1Pe
      </span>
      <div>
        <h1 className={styles.name}>OnePe</h1>
        <p className={styles.tagline}>Once & for all Payment</p>
      </div>
    </div>
  );
}
