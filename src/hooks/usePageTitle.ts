import { useEffect } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { RouteUtils } from "@/config/routes";

/** Names each page in the browser tab. Screen readers read it out when the page changes. */
export function usePageTitle() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const name = RouteUtils.getRouteName(pathname, searchParams);

  useEffect(() => {
    document.title = name === "OnePe" ? name : `${name} | OnePe`;
  }, [name]);
}
