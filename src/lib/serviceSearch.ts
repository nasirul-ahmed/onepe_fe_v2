import { findService } from "@/lib/appServices";
import type { AppService } from "@/lib/interfaces/services";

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

/** Search routes that name a service differently from its slug. */
const SLUG_ALIASES: Record<string, string> = { mobile: "recharge" };

/** Services whose name or keywords contain the text. */
export function matchServices(services: AppService[], query: string): AppService[] {
  const text = query.trim().toLowerCase();
  if (!text) return [];
  return services.filter((service) =>
    [service.name, ...(service.keywords ?? [])].some((term) => term.toLowerCase().includes(text)),
  );
}

/** The service behind a search result, by the end of its route ("/bill/gas") or its title. None if it is switched off. */
export function resolveSearchItem(services: AppService[], item: SearchItem): AppService | undefined {
  const lastSegment = item.route?.split("/").filter(Boolean).pop() ?? "";
  return (
    findService(services, SLUG_ALIASES[lastSegment] ?? lastSegment) ??
    services.find((service) => service.name.toLowerCase() === item.title.toLowerCase())
  );
}
