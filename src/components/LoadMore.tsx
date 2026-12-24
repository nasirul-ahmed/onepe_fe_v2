"use client";

import { useCallback, useRef } from "react";
import type { InfiniteData, UseInfiniteQueryResult } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import ErrorState from "./ErrorState";

interface LoadMoreProps {
  query: UseInfiniteQueryResult<InfiniteData<unknown>>;
}

/** The end of an endless list: loads the next page when it scrolls into view, and says when there is no more. */
export default function LoadMore({ query }: LoadMoreProps) {
  const { hasNextPage, isFetchingNextPage, isFetchNextPageError, isFetching, fetchNextPage } = query;
  // After a failure only the user retries, or a broken connection would be asked again without end.
  const loadsByItself = hasNextPage && !isFetching && !isFetchNextPageError;

  const observer = useRef<IntersectionObserver | null>(null);
  const markerRef = useCallback(
    (marker: HTMLDivElement | null) => {
      observer.current?.disconnect();
      if (!marker || !loadsByItself) return;
      observer.current = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) fetchNextPage();
      });
      observer.current.observe(marker);
    },
    [loadsByItself, fetchNextPage],
  );

  if (isFetchNextPageError) {
    return <ErrorState message="Couldn't load more." onRetry={() => fetchNextPage()} isRetrying={isFetching} />;
  }

  return (
    <div ref={markerRef} role="status" className="flex min-h-10 items-center justify-center text-xs text-on-surface-variant">
      {isFetchingNextPage && <Loader2 className="animate-spin" size={20} aria-label="Loading more" />}
      {!hasNextPage && "You've reached the end"}
    </div>
  );
}
