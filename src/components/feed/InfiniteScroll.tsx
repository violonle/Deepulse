"use client";

import { useEffect, useRef, useCallback } from "react";

interface InfiniteScrollProps {
  hasMore: boolean;
  onLoadMore: () => void;
  loading: boolean;
}

export function InfiniteScroll({ hasMore, onLoadMore, loading }: InfiniteScrollProps) {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const handleIntersect = useCallback(
    (entries: IntersectionObserverEntry[]) => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        onLoadMore();
      }
    },
    [hasMore, loading, onLoadMore]
  );

  useEffect(() => {
    observerRef.current = new IntersectionObserver(handleIntersect, {
      rootMargin: "200px",
    });

    if (sentinelRef.current) {
      observerRef.current.observe(sentinelRef.current);
    }

    return () => observerRef.current?.disconnect();
  }, [handleIntersect]);

  return (
    <div ref={sentinelRef} className="py-4 text-center">
      {loading && <p className="text-xs text-[var(--muted)]">Loading more...</p>}
      {!hasMore && !loading && (
        <p className="text-xs text-[var(--muted)] opacity-60">No more signals</p>
      )}
    </div>
  );
}
