import config from "@/config/config.json";
import type { AppService } from "@/lib/interfaces/services";

/** Every service with a page in the app. A static export can't open any other slug. */
export const APP_SERVICES: AppService[] = config.appServices;

/** Services that work today. The others open a "coming soon" page. Keep in step with `app/services/factory.tsx`. */
const AVAILABLE_SLUGS = ["recharge"];

export const isServiceAvailable = (slug: string) => AVAILABLE_SLUGS.includes(slug);

export const findServiceBySlug = (slug: string) => APP_SERVICES.find((service) => service.slug === slug);

export const hasServicePage = ({ slug }: AppService) => !!findServiceBySlug(slug);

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
