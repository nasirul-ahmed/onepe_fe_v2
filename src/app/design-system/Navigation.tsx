import { useState } from "react";
import { ArrowLeft, Bell, ChevronRight, History, House, LayoutGrid, Smartphone, User } from "lucide-react";
import AppBar from "@mui/material/AppBar";
import BottomNavigation from "@mui/material/BottomNavigation";
import BottomNavigationAction from "@mui/material/BottomNavigationAction";
import IconButton from "@mui/material/IconButton";
import List from "@mui/material/List";
import ListItem from "@mui/material/ListItem";
import ListItemButton from "@mui/material/ListItemButton";
import ListItemIcon from "@mui/material/ListItemIcon";
import ListItemText from "@mui/material/ListItemText";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import { Section } from "./Section";

const TABS = [
  { label: "Home", icon: House },
  { label: "History", icon: History },
  { label: "Services", icon: LayoutGrid },
  { label: "Profile", icon: User },
];

export function Navigation() {
  const [tab, setTab] = useState(0);

  return (
    <>
      <Section title="App bar">
        <AppBar component="div">
          <Toolbar disableGutters>
            <IconButton aria-label="Go back" color="inherit">
              <ArrowLeft size={20} aria-hidden="true" />
            </IconButton>
            <Typography variant="h5" component="p" noWrap sx={{ flex: 1, px: 1 }}>
              Page title
            </Typography>
            <IconButton aria-label="Notifications" color="inherit">
              <Bell size={20} aria-hidden="true" />
            </IconButton>
          </Toolbar>
        </AppBar>
      </Section>

      <Section title="Bottom navigation">
        <BottomNavigation value={tab} onChange={(_, next: number) => setTab(next)}>
          {TABS.map(({ label, icon: Icon }) => (
            <BottomNavigationAction key={label} label={label} icon={<Icon size={22} aria-hidden="true" />} />
          ))}
        </BottomNavigation>
      </Section>

      <Section title="List">
        <List disablePadding>
          {["Mobile recharge", "Wallet top-up"].map((label, index) => (
            <ListItem key={label} disablePadding>
              <ListItemButton selected={index === 0}>
                <ListItemIcon>
                  <Smartphone size={20} aria-hidden="true" />
                </ListItemIcon>
                <ListItemText primary={label} secondary={index === 0 ? "Selected" : "Supporting text"} />
                <ChevronRight size={18} aria-hidden="true" />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Section>
    </>
  );
}
