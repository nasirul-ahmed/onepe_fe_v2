import type { ComponentType } from "react";
import type { ZodType } from "zod";
import PromoBanner, { type PromoBannerProps, promoBannerSchema } from "./PromoBanner";

interface BannerEntry {
  component: ComponentType<PromoBannerProps>;
  schema: ZodType<PromoBannerProps>;
}

/** Keyed by `${component}_v${version}` as the backend sends them. */
export const COMPONENT_REGISTRY: Record<string, BannerEntry | undefined> = {
  promo_banner_v1: { component: PromoBanner, schema: promoBannerSchema },
};
