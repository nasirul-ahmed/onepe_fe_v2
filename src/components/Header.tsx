"use client";

import { useState, useEffect } from "react";
import { useTheme } from "next-themes";
import { ArrowLeft, Bell, type LucideIcon, Moon, Search, Sun } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { RouteUtils, ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";

interface HeaderActionProps {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
}

/** A 32px circle inside a 44px touch target. */
function HeaderAction({ icon: Icon, label, onClick }: HeaderActionProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-primary"
    >
      <span className="flex h-8 w-8 items-center justify-center rounded-full bg-muted text-on-surface-variant">
        <Icon size={16} aria-hidden="true" />
      </span>
    </button>
  );
}

const Header = () => {
  const { navigate, goBack } = useNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [mounted, setMounted] = useState(false);
  const { resolvedTheme, setTheme } = useTheme();

  // The theme is only known in the browser, so the header waits for it.
  useEffect(() => setMounted(true), []);

  if (!mounted || pathname === "/") return null;

  const isDark = resolvedTheme === "dark";

  return (
    <nav
      aria-label="Page"
      className="shrink-0 border-b border-outline-variant bg-background pt-[env(safe-area-inset-top)]"
    >
      <div className="flex min-h-14 items-center justify-between gap-2 px-2">
        <div className="flex min-w-0 flex-1 items-center">
          {RouteUtils.requiresBackButton(pathname) && (
            <button
              type="button"
              onClick={goBack}
              aria-label="Go back"
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-on-surface focus-visible:outline-2 focus-visible:outline-primary"
            >
              <ArrowLeft size={20} aria-hidden="true" />
            </button>
          )}
          {pathname === ROUTE_PATHS.HOME ? (
            <h1 className="px-2 pt-3 font-rocky text-xs font-bold leading-none text-on-surface">Onepe</h1>
          ) : (
            <h1 className="truncate px-2 text-base font-semibold text-on-surface sm:text-lg">
              {RouteUtils.getRouteName(pathname, searchParams)}
            </h1>
          )}
        </div>

        <div className="flex shrink-0 items-center">
          <HeaderAction icon={Search} label="Search" onClick={() => navigate(ROUTE_PATHS.SEARCH)} />
          <HeaderAction
            icon={isDark ? Sun : Moon}
            label={isDark ? "Switch to light theme" : "Switch to dark theme"}
            onClick={() => setTheme(isDark ? "light" : "dark")}
          />
          <HeaderAction
            icon={Bell}
            label="Notifications"
            onClick={() => navigate(ROUTE_PATHS.NOTIFICATIONS)}
          />
        </div>
      </div>
    </nav>
  );
};

export default Header;
