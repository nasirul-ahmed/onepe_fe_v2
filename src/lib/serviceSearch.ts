import config from "@/config/config.json";
import { AppService } from "@/lib/interfaces/services";

/** One row of GET /search. */
export interface SearchItem {
  id: string;
  title: string;
  type: string;
  keywords: string[];
  category: string;
  priority: number;
  route: string;
}

const SERVICES = config.appServices as AppService[];

/** Search routes that name a service differently from its slug in the app. */
const SLUG_ALIASES: Record<string, string> = { mobile: "recharge" };

export function findServiceBySlug(slug: string): AppService | undefined {
  return SERVICES.find((service) => service.slug === slug);
}

/** Services whose name or keywords contain the text. */
export function matchServices(query: string): AppService[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  return SERVICES.filter((service) =>
    [service.name, ...(service.keywords ?? [])].some((term) => term.toLowerCase().includes(text)),
  );
}

/**
 * Finds the app service behind a search result. Search routes ("/bill/gas", "/recharge/mobile") are not
 * app routes, so match on the configured route, then the last path segment, then the title.
 */
export function resolveSearchItem(item: SearchItem): AppService | undefined {
  const lastSegment = item.route?.split("/").filter(Boolean).pop() ?? "";
  return (
    SERVICES.find((service) => service.route === item.route) ??
    findServiceBySlug(SLUG_ALIASES[lastSegment] ?? lastSegment) ??
    SERVICES.find((service) => service.name.toLowerCase() === item.title.toLowerCase())
  );
}
