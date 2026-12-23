/**
 * Every colour in the app starts here. MUI turns these into `--mui-palette-*` CSS variables, and
 * `styles/globals.css` maps the Tailwind and CSS-module tokens (`--color-*`) onto those.
 *
 * After changing a value run `npm run check:contrast`. Keep this file free of imports: that script
 * loads it directly in Node.
 */

/** `container` / `onContainer` are the soft background and its text, used by soft buttons, chips and alerts. */
interface ToneColors {
  light: string;
  main: string;
  dark: string;
  contrastText: string;
  container: string;
  onContainer: string;
}

export const TONES = ["primary", "secondary", "success", "warning", "error", "info"] as const;
export type Tone = (typeof TONES)[number];

interface AppPalette extends Record<Tone, ToneColors> {
  background: { default: string; paper: string };
  text: { primary: string; secondary: string; disabled: string };
  divider: string;
  /** Borders that identify a control, such as an input or an unchecked switch. */
  outline: string;
  /** Tonal steps above `background`, from subtle (1) to strong (5). */
  surface: { 1: string; 2: string; 3: string; 4: string; 5: string; variant: string };
  scrim: string;
  shadowColor: string;
}

const lightPrimary: ToneColors = {
  light: "#4c86ea",
  main: "#1559d6",
  dark: "#0f46ab",
  contrastText: "#ffffff",
  container: "#e2ecfd",
  onContainer: "#0c2d6b",
};

const darkPrimary: ToneColors = {
  light: "#b3d0ff",
  main: "#8ab6ff",
  dark: "#6ca2f7",
  contrastText: "#06225a",
  container: "#17366f",
  onContainer: "#dce8ff",
};

export const lightPalette: AppPalette = {
  primary: lightPrimary,
  secondary: {
    light: "#6b7585",
    main: "#4a5365",
    dark: "#353d4c",
    contrastText: "#ffffff",
    container: "#e6e9ef",
    onContainer: "#232a36",
  },
  success: {
    light: "#2f9e58",
    main: "#157038",
    dark: "#0f552a",
    contrastText: "#ffffff",
    container: "#dcf5e5",
    onContainer: "#0a3d1f",
  },
  warning: {
    light: "#cf7a1c",
    main: "#9a4a07",
    dark: "#763805",
    contrastText: "#ffffff",
    container: "#fdf0d5",
    onContainer: "#4f2703",
  },
  error: {
    light: "#d64a42",
    main: "#b3261e",
    dark: "#8c1d17",
    contrastText: "#ffffff",
    container: "#fde4e2",
    onContainer: "#5c100b",
  },
  // One blue in the app: "info" is the brand colour, not a second blue.
  info: lightPrimary,
  background: { default: "#f7f8fa", paper: "#ffffff" },
  text: { primary: "#171a21", secondary: "#4b5262", disabled: "#8b92a0" },
  divider: "#dde1e8",
  outline: "#737b8b",
  surface: {
    1: "#f1f3f6",
    2: "#ebeef3",
    3: "#e5e9ef",
    4: "#dfe4eb",
    5: "#d9dfe7",
    variant: "#e6e9ef",
  },
  scrim: "rgba(15, 18, 24, 0.48)",
  shadowColor: "rgba(20, 28, 45, 0.12)",
};

export const darkPalette: AppPalette = {
  primary: darkPrimary,
  secondary: {
    light: "#d3d9e4",
    main: "#b8c0cf",
    dark: "#9fa9bb",
    contrastText: "#1d232e",
    container: "#333a47",
    onContainer: "#e3e8f0",
  },
  success: {
    light: "#92e4b0",
    main: "#5fd08a",
    dark: "#46b973",
    contrastText: "#06311a",
    container: "#12452a",
    onContainer: "#d3f6e0",
  },
  warning: {
    light: "#fbd58a",
    main: "#f3b84b",
    dark: "#dca035",
    contrastText: "#422203",
    container: "#573307",
    onContainer: "#fdecc8",
  },
  error: {
    light: "#ffcfca",
    main: "#ffb0a8",
    dark: "#f58f85",
    contrastText: "#5c0a06",
    container: "#74201a",
    onContainer: "#ffe0dd",
  },
  info: darkPrimary,
  background: { default: "#0f1115", paper: "#171a20" },
  text: { primary: "#e8eaee", secondary: "#b5bbc7", disabled: "#737a87" },
  divider: "#2c313b",
  outline: "#868d9b",
  surface: {
    1: "#1a1d24",
    2: "#1f232b",
    3: "#252932",
    4: "#2b303a",
    5: "#323843",
    variant: "#2f3540",
  },
  scrim: "rgba(0, 0, 0, 0.64)",
  shadowColor: "rgba(0, 0, 0, 0.5)",
};
