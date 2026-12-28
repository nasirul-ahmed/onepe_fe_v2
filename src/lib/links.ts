import { FRONTEND_BASE_URL } from "@/config";
import { ROUTE_PATHS, RouteUtils } from "@/config/routes";
import { servicePath, slugFromUrl } from "@/lib/appServices";

/** `onepe://` opens the installed app from outside. `deep_link://` is the older form used in banners. */
const APP_SCHEME = /^(onepe|deep_link):\/\/\/?/;

/**
 * The page inside the app that a link means, or null when it is another site or no page of ours. It accepts app paths
 * ("/services/recharge"), app-scheme links and full web addresses.
 * A link only ever opens a page. Payments always need the user's own tap.
 */
export function toAppPath(link: string): string | null {
  const home = new URL(FRONTEND_BASE_URL);
  let url: URL;
  try {
    const isPath = link.startsWith("/");
    if (!isPath && !APP_SCHEME.test(link) && !/^https?:/.test(link)) return null;
    url = new URL(link.replace(APP_SCHEME, "/"), home);
  } catch {
    return null;
  }
  if (url.hostname !== home.hostname) return null;

  const path = url.pathname.replace(/\/+$/, "") || ROUTE_PATHS.HOME;
  if (!RouteUtils.resolve(path)) return null;

  // Services added after this release have no page of their own in the export.
  const slug = slugFromUrl(path, url.searchParams);
  if (slug && !servicePath(slug).startsWith(path)) return servicePath(slug);
  return `${path}${url.search}`;
}

/** The login page, remembering where the user wanted to go. */
export function loginPath(wantedPage?: string): string {
  const isWorthKeeping = wantedPage && ![ROUTE_PATHS.HOME, ROUTE_PATHS.LOGIN, "/"].includes(wantedPage.split("?")[0]);
  return isWorthKeeping ? `${ROUTE_PATHS.LOGIN}?${new URLSearchParams({ next: wantedPage })}` : ROUTE_PATHS.LOGIN;
}

/** Where to go after login. Only pages of the app: anyone can write a link to the login page. */
export function pageAfterLogin(searchParams: URLSearchParams): string {
  const wanted = toAppPath(searchParams.get("next") ?? "");
  return wanted && !wanted.startsWith(ROUTE_PATHS.LOGIN) ? wanted : ROUTE_PATHS.HOME;
}
