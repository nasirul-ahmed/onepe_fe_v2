/** The only corner radii in the design system, in px. */
export const RADIUS = {
  /** Small details: badges, skeleton lines */
  sm: 8,
  /** Controls: buttons, inputs, list rows */
  md: 12,
  /** Containers: cards */
  lg: 16,
  /** Overlays: dialogs, bottom sheets */
  xl: 24,
  pill: 999,
} as const;

/** Smallest touch target for any control, in px. */
export const MIN_TOUCH_TARGET = 44;
