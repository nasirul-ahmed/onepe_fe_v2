import { ReactNode } from "react";
import styles from "@/styles/components/contentLayout.module.css";
import { cn } from "@/lib/utils";

interface ContentLayoutProps {
  children: ReactNode;
  className?: string;
}

/** Scrollable page body. Loading is shown by each section, so one request never hides the whole page. */
const ContentLayout = ({ children, className }: ContentLayoutProps) => (
  <main className={cn(styles.contentLayout, className)}>
    <div className={styles.contentContainer}>{children}</div>
  </main>
);

export default ContentLayout;
