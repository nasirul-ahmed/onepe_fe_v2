import { FRONTEND_BASE_URL } from "@/config";
import { RouteUtils } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";

const APP_LINK_PREFIX = "deep_link://";
/** Anything else, such as `javascript:`, is ignored: these links come from the server. */
const EXTERNAL_PROTOCOLS = ["https:", "http:", "tel:", "mailto:"];

const parseUrl = (text: string) => {
  try {
    return new URL(text);
  } catch {
    return null;
  }
};

/**
 * Opens a link sent by the server, for example a banner's button. It can be an app path ("/services/recharge"),
 * "deep_link://services/recharge", a full URL into the app, or another site. Unknown app paths do nothing.
 */
export const useDeepLink = () => {
  const { navigate } = useNavigation();

  const handleAction = (action: string) => {
    if (action.startsWith("/")) return navigate(action);
    if (action.startsWith(APP_LINK_PREFIX)) return navigate(`/${action.slice(APP_LINK_PREFIX.length)}`);

    const url = parseUrl(action);
    if (!url || !EXTERNAL_PROTOCOLS.includes(url.protocol)) return;

    const isAppUrl = url.hostname === new URL(FRONTEND_BASE_URL).hostname && RouteUtils.resolve(url.pathname);
    if (isAppUrl) navigate(`${url.pathname}${url.search}`);
    else window.open(action, "_blank", "noopener,noreferrer");
  };

  return { handleAction };
};
