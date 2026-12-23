/**
 * Checks the theme's colour pairs against WCAG AA in light and dark:
 * 4.5:1 for text, 3:1 for the borders that identify a control. Run: npm run check:contrast
 */
import { TONES, darkPalette, lightPalette } from "../src/theme/palette.ts";

const TEXT = 4.5;
const CONTROL_BORDER = 3;

function luminance(hex) {
  const [r, g, b] = [1, 3, 5]
    .map((start) => parseInt(hex.slice(start, start + 2), 16) / 255)
    .map((channel) => (channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

function contrast(a, b) {
  const [darker, lighter] = [luminance(a), luminance(b)].sort((x, y) => x - y);
  return (lighter + 0.05) / (darker + 0.05);
}

/** [description, foreground, background, minimum ratio] */
function pairs(palette) {
  const { background, text, surface, outline } = palette;
  const pages = { "background.default": background.default, "background.paper": background.paper };
  const surfaces = {
    ...pages,
    ...Object.fromEntries(Object.entries(surface).map(([key, value]) => [`surface.${key}`, value])),
  };

  return [
    ...Object.entries(surfaces).flatMap(([name, color]) => [
      [`text.primary on ${name}`, text.primary, color, TEXT],
      [`text.secondary on ${name}`, text.secondary, color, TEXT],
    ]),
    ...Object.entries(pages).map(([name, color]) => [`outline on ${name}`, outline, color, CONTROL_BORDER]),
    ["snackbar text", background.default, text.primary, TEXT],
    ...TONES.flatMap((tone) => {
      const { main, dark, contrastText, container, onContainer } = palette[tone];
      return [
        ...["background.default", "background.paper", "surface.1", "surface.2"].map((name) => [
          `${tone}.main on ${name}`,
          main,
          surfaces[name],
          TEXT,
        ]),
        [`${tone}.contrastText on main`, contrastText, main, TEXT],
        [`${tone}.contrastText on dark (hover)`, contrastText, dark, TEXT],
        [`${tone}.onContainer on container`, onContainer, container, TEXT],
      ];
    }),
  ];
}

let failures = 0;
for (const [mode, palette] of Object.entries({ light: lightPalette, dark: darkPalette })) {
  const results = pairs(palette).map(([name, fg, bg, minimum]) => ({ name, minimum, ratio: contrast(fg, bg) }));
  const failed = results.filter(({ ratio, minimum }) => ratio < minimum);
  const lowest = Math.min(...results.filter(({ minimum }) => minimum === TEXT).map(({ ratio }) => ratio));

  console.log(`${mode}: ${results.length - failed.length}/${results.length} pairs pass, lowest text ratio ${lowest.toFixed(2)}`);
  for (const { name, ratio, minimum } of failed) console.error(`  FAIL ${name}: ${ratio.toFixed(2)}, needs ${minimum}`);
  failures += failed.length;
}
process.exit(failures ? 1 : 0);
