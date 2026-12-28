import { ROUTE_PATHS } from "@/config/routes";
import type { AppService } from "@/lib/interfaces/services";

/**
 * Services with a page of their own in the static export. This is only about nicer addresses: any other service on the
 * server's list opens at `/services/open?service=<slug>` and works the same.
 */
export const SERVICE_PAGES = [
  "recharge",
  "dth",
  "electricity",
  "water",
  "gas",
  "fastag",
  "credit-card",
  "insurance",
  "education-fees",
  "rent",
  "loan-emi",
];

/** The page that opens a service named in the address. */
export const OPEN_SERVICE = "open";

export function servicePath(slug: string): string {
  return SERVICE_PAGES.includes(slug)
    ? `${ROUTE_PATHS.SERVICES}/${slug}`
    : `${ROUTE_PATHS.SERVICES}/${OPEN_SERVICE}?${new URLSearchParams({ service: slug })}`;
}

/** Mobile recharge has one page, whatever the CMS calls the service. */
export const pathOfService = ({ slug, screen }: AppService) =>
  servicePath(screen === "mobile_recharge" ? "recharge" : slug);

/** Which service an address is about, or undefined when it isn't a service page. */
export function slugFromUrl(pathname: string, searchParams: URLSearchParams | null): string | undefined {
  const [, section, slug] = pathname.split("/");
  if (section !== "services" || !slug) return undefined;
  return slug === OPEN_SERVICE ? (searchParams?.get("service") ?? undefined) : slug;
}

export const findService = (services: AppService[], slug: string | undefined) =>
  services.find((service) => service.slug === slug) ??
  (slug === "recharge" ? services.find((service) => service.screen === "mobile_recharge") : undefined);

export interface ServicesGroup {
  category: string;
  items: AppService[];
}

/** Groups by category, keeping the order the services came in. */
export function groupByCategory(services: AppService[]): ServicesGroup[] {
  const groups = new Map<string, AppService[]>();
  for (const service of services) {
    groups.set(service.category, [...(groups.get(service.category) ?? []), service]);
  }
  return [...groups].map(([category, items]) => ({ category, items }));
}
