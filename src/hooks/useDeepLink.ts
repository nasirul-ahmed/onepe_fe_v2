import { useNavigation } from "@/hooks/useNavigate";
import { toAppPath } from "@/lib/links";

/** Anything else, such as `javascript:`, is ignored: these links come from the server. */
const EXTERNAL_LINK = /^(https?|tel|mailto):/;

/** Opens a link sent by the server, for example a banner's button: a page of the app, or another site in a new tab. */
export const useDeepLink = () => {
  const { navigate } = useNavigation();

  const handleAction = (action: string) => {
    const path = toAppPath(action);
    if (path) navigate(path);
    else if (EXTERNAL_LINK.test(action)) window.open(action, "_blank", "noopener,noreferrer");
  };

  return { handleAction };
};
