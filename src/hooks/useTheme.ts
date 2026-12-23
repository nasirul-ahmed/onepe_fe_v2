"use client";

import { useColorScheme } from "@mui/material/styles";

/** The app's light/dark setting. Use this instead of MUI's hook, so screens don't depend on MUI directly. */
export const useTheme = () => {
  const { colorScheme, setMode } = useColorScheme();
  const theme: "light" | "dark" = colorScheme === "dark" ? "dark" : "light";

  return {
    /** What is on screen. "light" until `mounted`, because the server can't know the user's choice. */
    theme,
    mounted: colorScheme !== undefined,
    /** Saves the choice on this device. "system" follows the device setting. */
    setTheme: setMode,
    toggleTheme: () => setMode(theme === "dark" ? "light" : "dark"),
  };
};
