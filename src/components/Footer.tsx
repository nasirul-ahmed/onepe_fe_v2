"use client";

import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import { History, House, LayoutGrid, User } from "lucide-react";
import { usePathname } from "next/navigation";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";

/** Each of these routes must have `isBottomTabRoute: true` in config/routes.ts. */
const TABS = [
  { path: ROUTE_PATHS.HOME, label: "Home", icon: House },
  { path: ROUTE_PATHS.TRANSACTIONS, label: "History", icon: History },
  { path: ROUTE_PATHS.SERVICES, label: "Services", icon: LayoutGrid },
  { path: ROUTE_PATHS.PROFILE, label: "Profile", icon: User },
];

export default function Footer() {
  const { navigate } = useNavigation();
  const pathname = usePathname();

  return (
    <BottomNavigation component="nav" aria-label="Main" value={pathname}>
      {TABS.map(({ path, label, icon: Icon }) => (
        <BottomNavigationAction
          key={path}
          value={path}
          label={label}
          icon={<Icon size={20} aria-hidden="true" />}
          aria-current={pathname === path ? "page" : undefined}
          onClick={() => navigate(path)}
        />
      ))}
    </BottomNavigation>
  );
}
