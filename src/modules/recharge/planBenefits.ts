import type { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";

/** The calls and SMS a plan includes, as text. Empty when the provider lists none. */
export function getPlanBenefits({ benefits }: MobileRechargePlan): string[] {
  return [
    benefits?.unlimitedCalls ? "Unlimited voice calls" : null,
    typeof benefits?.sms === "string" ? benefits.sms : null,
  ].filter((benefit): benefit is string => !!benefit);
}
