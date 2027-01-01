"use client";

import Card from "@mui/material/Card";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import { Bell, ChevronRight, Gift, LogOut, MonitorSmartphone, Moon, Sun, UserPlus } from "lucide-react";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import SectionHeader from "@/components/SectionHeader";
import Switch from "@/components/Switch";
import { ROUTE_PATHS } from "@/config/routes";
import { useLogout } from "@/hooks/useAuth";
import { useNavigation } from "@/hooks/useNavigate";
import { useTheme } from "@/hooks/useTheme";
import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import AccountCard from "./AccountCard";

/** Only destinations that exist. Security returns when its screen is built. */
const ACCOUNT_LINKS = [
  { icon: Gift, label: "Rewards", path: ROUTE_PATHS.REWARDS },
  { icon: UserPlus, label: "Invite friends", path: ROUTE_PATHS.INVITE },
  { icon: MonitorSmartphone, label: "Manage devices", path: ROUTE_PATHS.MANAGE_DEVICES },
  { icon: Bell, label: "Manage notifications", path: ROUTE_PATHS.MANAGE_NOTIFICATIONS },
];

export default function ProfileContent() {
  const { theme, toggleTheme } = useTheme();
  const { navigate } = useNavigation();
  const openModal = useAppStore((state) => state.openModal);
  const { mutate: logout, isPending: isSigningOut } = useLogout();
  const isDark = theme === "dark";
  const ThemeIcon = isDark ? Moon : Sun;

  const askSignOut = () =>
    openModal(MODAL_TYPES.CONFIRM_ACTION, {
      title: "Sign out?",
      message: "You'll need a new OTP to come back.",
      confirmLabel: "Sign out",
      errorMessage: "Couldn't sign out. Try again.",
      // Not awaited: the phone is signed out even when the server can't be reached.
      onConfirm: async () => logout(),
    });

  return (
    <ContentLayout>
      <div className="flex flex-col gap-6">
        <AccountCard />

        <section className="flex flex-col gap-2">
          <SectionHeader title="Account" />
          <Card>
            <List disablePadding>
              {ACCOUNT_LINKS.map(({ icon: Icon, label, path }) => (
                <ListItem key={path} disablePadding>
                  <ListItemButton component="button" onClick={() => navigate(path)}>
                    <ListItemIcon>
                      <Icon size={20} aria-hidden="true" />
                    </ListItemIcon>
                    <ListItemText primary={label} />
                    <ChevronRight size={18} aria-hidden="true" />
                  </ListItemButton>
                </ListItem>
              ))}
            </List>
          </Card>
        </section>

        <section className="flex flex-col gap-2">
          <SectionHeader title="Appearance" />
          <Card>
            <List disablePadding>
              <ListItem secondaryAction={<Switch aria-label="Dark mode" checked={isDark} onChange={toggleTheme} />}>
                <ListItemIcon>
                  <ThemeIcon size={20} aria-hidden="true" />
                </ListItemIcon>
                <ListItemText primary="Dark mode" secondary={isDark ? "Dark mode is on" : "Light mode is on"} />
              </ListItem>
            </List>
          </Card>
        </section>

        <Button
          variant="outline"
          icon={LogOut}
          onClick={askSignOut}
          disabled={isSigningOut}
          aria-busy={isSigningOut}
          className="border-error text-error"
        >
          {isSigningOut ? "Signing out..." : "Sign out"}
        </Button>
      </div>
    </ContentLayout>
  );
}
