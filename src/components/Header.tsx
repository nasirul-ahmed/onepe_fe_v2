"use client";

import AppBar from "@mui/material/AppBar";
import IconButton from "@mui/material/IconButton";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { ArrowLeft, Bell, Moon, Search, Sun } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { ROUTE_PATHS, RouteUtils } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useTheme } from "@/hooks/useTheme";

/** Search, theme and notifications: shown on the main tabs only, so inner pages have room for their title. */
function HeaderActions() {
  const { navigate } = useNavigation();
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";
  const ThemeIcon = isDark ? Sun : Moon;

  return (
    <>
      <IconButton aria-label="Search" onClick={() => navigate(ROUTE_PATHS.SEARCH)}>
        <Search size={20} aria-hidden="true" />
      </IconButton>
      <IconButton aria-label={isDark ? "Switch to light theme" : "Switch to dark theme"} onClick={toggleTheme}>
        <ThemeIcon size={20} aria-hidden="true" />
      </IconButton>
      <IconButton aria-label="Notifications" onClick={() => navigate(ROUTE_PATHS.NOTIFICATIONS)}>
        <Bell size={20} aria-hidden="true" />
      </IconButton>
    </>
  );
}

export default function Header() {
  const { goBack } = useNavigation();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  return (
    <AppBar>
      <Toolbar disableGutters sx={{ px: 1 }}>
        {RouteUtils.requiresBackButton(pathname) && (
          <IconButton aria-label="Go back" color="inherit" onClick={goBack}>
            <ArrowLeft size={20} aria-hidden="true" />
          </IconButton>
        )}
        {pathname === ROUTE_PATHS.HOME ? (
          <h1 className="flex-1 px-2 pt-3 font-rocky text-xs font-bold leading-none">Onepe</h1>
        ) : (
          <Typography variant="h4" component="h1" noWrap sx={{ flex: 1, px: 1, fontSize: "min(1.125rem, 6vw)" }}>
            {RouteUtils.getRouteName(pathname, searchParams)}
          </Typography>
        )}
        {RouteUtils.isBottomTab(pathname) && <HeaderActions />}
      </Toolbar>
    </AppBar>
  );
}
