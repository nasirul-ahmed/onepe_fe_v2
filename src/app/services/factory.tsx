import { type ComponentType, lazy } from "react";
import ComingSoon from "@/components/ComingSoon";

interface ServiceModuleProps {
  slug: string;
}

/** The screen of each finished service. Add its slug to AVAILABLE_SLUGS in `lib/appServices.ts` too. */
const MODULES: Record<string, ComponentType<ServiceModuleProps>> = {
  recharge: lazy(() => import("@/modules/recharge/mobile-recharge")),
};

export const getServiceModule = (slug: string) => MODULES[slug] ?? ComingSoon;
