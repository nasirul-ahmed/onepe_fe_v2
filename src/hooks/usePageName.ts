import { usePathname, useSearchParams } from "next/navigation";
import { RouteUtils } from "@/config/routes";
import { findService, slugFromUrl } from "@/lib/appServices";
import { useAppServices } from "./useAppServices";

/** Steps that say more than the service's name. */
const STEP_NAMES: Record<string, string> = {
  plans: "Select Plan",
  confirm: "Confirm Payment",
  "recharge-status": "Recharge Status",
  status: "Payment Status",
};

/** The current page's title, for the header and the browser tab. Service names come from the server. */
export function usePageName(): string {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { services } = useAppServices();

  const slug = slugFromUrl(pathname, searchParams);
  if (slug) {
    const stepName = STEP_NAMES[searchParams.get("step") ?? ""];
    const name = stepName ?? findService(services, slug)?.name;
    if (name) return name;
  }
  return RouteUtils.resolve(pathname)?.config.name ?? "OnePe";
}
