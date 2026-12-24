import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface NavigationStore {
  /** Use `getPagesBehind` to read it. */
  history: string[];
  /** Opens a page from `url`, which is then behind it. */
  push: (url: string) => void;
  /** The browser moved through its own history: brings the list in line with where it ended up. */
  syncTo: (url: string, leftUrl: string) => void;
  clear: () => void;
}

/**
 * The pages behind `url`, oldest first: the browser history since the last main tab.
 * After the browser's back button the page can change before the list does, so everything from `url` on is ignored.
 */
export function getPagesBehind(url: string, history: string[] = useNavigationStore.getState().history): string[] {
  const index = history.lastIndexOf(url);
  return index === -1 ? history : history.slice(0, index);
}

/**
 * Mirrors the browser history, which can't be read. It tells whether there is a page to go back to, and how far
 * back an earlier page is. Kept per tab like the browser history itself; only `useNavigation` and
 * `useHistoryTracking` may change it.
 */
export const useNavigationStore = create<NavigationStore>()(
  persist(
    (set) => ({
      history: [],

      push: (url) => set(({ history }) => ({ history: [...getPagesBehind(url, history), url] })),

      syncTo: (url, leftUrl) =>
        set(({ history }) => {
          const isForward = !history.includes(url) && url !== leftUrl;
          return { history: isForward ? [...history, leftUrl] : getPagesBehind(url, history) };
        }),

      clear: () => set({ history: [] }),
    }),
    {
      name: "navigation-history",
      storage: createJSONStorage(() => sessionStorage),
    },
  ),
);
