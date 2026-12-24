import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

/** A stand-in for `next/navigation` on top of jsdom's real history, so Back and Forward work as in a browser. */
const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());
// Like Next: the page has already changed when listeners added later hear about it.
window.addEventListener("popstate", () => flushSync(notify));

const current = () => window.location.pathname + window.location.search;

const push = (to: string) => {
  window.history.pushState(null, "", to);
  notify();
};
const replace = (to: string) => {
  window.history.replaceState(null, "", to);
  notify();
};

/** `push` and `replace` can be replaced in a test to delay a page change, which takes a moment in the real app too. */
export const router = { open: push, push, replace, back: () => window.history.back(), prefetch: () => {}, current };

const useUrl = () =>
  useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, current);

export const useRouter = () => router;
export const usePathname = () => useUrl().split("?")[0];
export const useSearchParams = () => new URLSearchParams(useUrl().split("?")[1]);
