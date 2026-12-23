"use client";

import Snackbar from "@mui/material/Snackbar";
import { useLastOpened } from "@/hooks/useLastOpened";
import { useAppStore } from "@/store/app-store";

/** The app's one snackbar. Show it with `showSnackbar` from the app store. */
export default function AppSnackbar() {
  const snackbar = useAppStore((state) => state.snackbar);
  const hideSnackbar = useAppStore((state) => state.hideSnackbar);
  const { content, key } = useLastOpened(snackbar);

  return (
    <Snackbar
      key={key}
      open={!!snackbar}
      message={content?.message}
      autoHideDuration={content?.durationMs}
      onClose={(_, reason) => {
        // A tap elsewhere shouldn't dismiss a message before it has been read.
        if (reason !== "clickaway") hideSnackbar();
      }}
    />
  );
}
