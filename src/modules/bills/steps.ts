import { OPEN_SERVICE, servicePath } from "@/lib/appServices";

export type BillStep = "details" | "confirm" | "status";

/** The address of each step. Always use these: going back to a step only works if its address is the same. */
export function billSteps(slug: string) {
  const start = servicePath(slug);
  const [path, query] = start.split("?");
  const at = (step: BillStep, extra: Record<string, string> = {}) => {
    const params = new URLSearchParams(path.endsWith(`/${OPEN_SERVICE}`) ? query : undefined);
    for (const [key, value] of Object.entries({ step, ...extra })) params.set(key, value);
    return `${path}?${params}`;
  };
  return {
    billers: start,
    details: at("details"),
    confirm: at("confirm"),
    status: (orderId: string) => at("status", { orderId }),
  };
}
