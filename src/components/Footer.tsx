"use client";

import { Home, History, LayoutGrid, User } from "lucide-react";
import { usePathname } from "next/navigation";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { cn } from "@/lib/utils";
import styles from "@/styles/components/footer.module.css";

/** Each of these routes must have `isBottomTabRoute: true` in config/routes.ts. */
const NAV_ITEMS = [
  { path: ROUTE_PATHS.HOME, label: "Home", icon: Home },
  { path: ROUTE_PATHS.TRANSACTIONS, label: "History", icon: History },
  { path: ROUTE_PATHS.SERVICES, label: "Services", icon: LayoutGrid },
  { path: ROUTE_PATHS.PROFILE, label: "Profile", icon: User },
];

const Footer = () => {
  const { navigate } = useNavigation();
  const pathname = usePathname();

  if (pathname === "/") return null;

  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {NAV_ITEMS.map(({ path, label, icon: Icon }) => {
          const isActive = pathname === path;
          return (
            <li key={path} className={styles.item}>
              <button
                type="button"
                aria-current={isActive ? "page" : undefined}
                onClick={() => !isActive && navigate(path)}
                className={cn(styles.navButton, isActive && styles.navButtonActive)}
              >
                <span className={styles.iconContainer}>
                  <Icon size={20} aria-hidden="true" />
                </span>
                {label}
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Footer;
