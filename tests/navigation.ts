import { useSyncExternalStore } from "react";

/** A small stand-in for `next/navigation`: it only remembers the current URL. */
let url = "/";
const listeners = new Set<() => void>();

const open = (to: string) => {
  url = to;
  listeners.forEach((listener) => listener());
};

/** `push` can be replaced in a test to delay a page change, which takes a moment in the real app too. */
export const router = { open, push: open, replace: open, prefetch: () => {}, current: () => url };

const useUrl = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => url,
  );

export const useRouter = () => router;
export const usePathname = () => useUrl().split("?")[0];
export const useSearchParams = () => new URLSearchParams(useUrl().split("?")[1]);
