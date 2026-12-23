"use client";

import { useEffect } from "react";
import { motion } from "framer-motion";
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
    <div className={styles.splashContainer}>
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.3, ease: "easeOut" }}
        className={styles.mainContent}
      >
        <div className={styles.logoWrapper}>
          <div className={styles.logoOuterRing} />
          <div className={styles.logoInnerCircle}>
            <span className={styles.logoText}>1Pe</span>
          </div>
        </div>
        <h1 className={styles.appName}>
          <span className={styles.appNameOne}>One</span>
          <span className={styles.appNamePe}>Pe</span>
        </h1>
        <p className={styles.tagline}>Once & for all Payment</p>
      </motion.div>
    </div>
  );
}
