import { useEffect } from "react";
import { usePageName } from "./usePageName";

/** Names each page in the browser tab. Screen readers read it out when the page changes. */
export function usePageTitle() {
  const name = usePageName();

  useEffect(() => {
    document.title = name === "OnePe" ? name : `${name} | OnePe`;
  }, [name]);
}
