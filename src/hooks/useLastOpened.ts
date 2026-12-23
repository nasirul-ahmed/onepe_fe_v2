import { useState } from "react";

/**
 * Keeps an overlay's content while it animates closed, when the store has already cleared it.
 *
 * `key` changes on every opening. Put it on the content, so reopening never shows state left over
 * from the previous time, such as a checkout choice that was already made.
 */
export function useLastOpened<T extends object>(current: T | null) {
  const [last, setLast] = useState<{ content: T | null; key: number }>({ content: null, key: 0 });

  // Updating during render is React's pattern for this: the overlay never paints an outdated frame.
  if (current && current !== last.content) {
    setLast({ content: current, key: last.key + 1 });
  }

  return last;
}
