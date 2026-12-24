import type { InfiniteData } from "@tanstack/react-query";
import type { Paginated } from "@/types/paginated";

/**
 * All loaded items, each once. The API pages by position, so a new transaction moves the last item of one page to
 * the start of the next, where it would look like a second charge.
 */
export function flattenPages<T extends { id: string }>(data: InfiniteData<Paginated<T>>): T[] {
  const items = data.pages.flatMap((page) => page.items);
  return [...new Map(items.map((item) => [item.id, item])).values()];
}
