import { useEffect, useRef } from "react";
import { App } from "@capacitor/app";
import { Capacitor } from "@capacitor/core";
import { usePathname } from "next/navigation";
import { useNavigation } from "@/hooks/useNavigate";
import { toAppPath } from "@/lib/links";

/** Opens the page of a link that brought the user into the installed app. Used once, by `AppLayout`. */
export function useAppLinks() {
  const { navigate } = useNavigation();
  const pathname = usePathname();
  const openRef = useRef<(url: string) => void>(() => {});

  useEffect(() => {
    openRef.current = (url) => {
      const path = toAppPath(url);
      // While the app is starting, the link takes the place of the redirect to Home.
      if (path) navigate(path, { replace: pathname === "/" });
    };
  });

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    // Capacitor keeps the link that started the app until someone listens.
    const listener = App.addListener("appUrlOpen", ({ url }) => openRef.current(url));
    return () => {
      listener.then((handle) => handle.remove());
    };
  }, []);
}
