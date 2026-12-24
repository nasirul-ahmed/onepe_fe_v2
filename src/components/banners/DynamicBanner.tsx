import type { BaseBanner } from "@/types/banner";
import { COMPONENT_REGISTRY } from "./registry";

/** The component for a banner with its checked props, or null if this version of the app can't show it. */
function resolveBanner({ component, version, data }: BaseBanner) {
  const entry = COMPONENT_REGISTRY[`${component}_v${version}`];
  if (!entry) return null;
  const parsed = entry.schema.safeParse(data.props);
  if (!parsed.success) return null;

  return {
    Component: entry.component,
    // The button's target can come with the props or as the banner's first event (see CreateBannerDto).
    props: { ...parsed.data, action: parsed.data.action ?? data.events?.[0]?.action },
  };
}

export const canShowBanner = (banner: BaseBanner) => resolveBanner(banner) !== null;

export default function DynamicBanner({ banner }: { banner: BaseBanner }) {
  const resolved = resolveBanner(banner);
  if (!resolved) return null;

  const { Component, props } = resolved;
  return <Component {...props} />;
}
