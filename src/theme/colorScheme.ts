/**
 * Shared by the theme provider and the script that sets the theme class before first paint.
 * They must agree, or the page flashes the wrong theme on load.
 */
export const COLOR_SCHEME_CONFIG = {
  /** The key next-themes used, so a choice saved before the move to MUI still applies. */
  modeStorageKey: "theme",
  /** New users follow their device until they choose. */
  defaultMode: "system",
} as const;

/** Puts `light` or `dark` on <html>. Tailwind's `dark:` variant in globals.css relies on it. */
export const COLOR_SCHEME_ATTRIBUTE = "class";
