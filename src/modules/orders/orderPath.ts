import { billSteps } from "@/modules/bills/steps";
import { RECHARGE_STEPS } from "@/modules/recharge/steps";

/** The status page of a recharge or bill. The types are loose because older orders may lack a service. */
export function orderPath(orderId: string, serviceType: unknown, serviceSlug: unknown): string | undefined {
  if (serviceType === "MOBILE_RECHARGE") return RECHARGE_STEPS.status(orderId);
  if (typeof serviceSlug === "string") return billSteps(serviceSlug).status(orderId);
}
