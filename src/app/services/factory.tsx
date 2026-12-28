import { type ComponentType, lazy } from "react";
import type { AppService } from "@/lib/interfaces/services";

export interface ServiceModuleProps {
  service: AppService;
}

/**
 * The app's built-in screens, by the `screen` a service has in the CMS. Staff can add services that use them at any
 * time. A new kind of screen needs an entry here and an app release.
 */
const SCREENS: Record<string, ComponentType<ServiceModuleProps>> = {
  mobile_recharge: lazy(() => import("@/modules/recharge/mobile-recharge")),
  bill_payment: lazy(() => import("@/modules/bills/bill-payment")),
};

export const getServiceScreen = (screen: string): ComponentType<ServiceModuleProps> | undefined => SCREENS[screen];
