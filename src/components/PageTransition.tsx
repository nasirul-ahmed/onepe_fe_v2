"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";
import styles from "@/styles/components/pageTransition.module.css";

/**
 * A brief fade on each new page. The old page goes at once and nothing slides, so the new page can be read
 * and tapped straight away. Pages shouldn't add entrance animations of their own: the waits add up.
 */
export default function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  return (
    <div key={pathname} className={styles.page}>
      {children}
    </div>
  );
}
