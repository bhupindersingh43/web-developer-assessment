import { useEffect, useEffectEvent, useRef } from "react";

export function useInfiniteScroll(batch: number, onLoadMore: () => void) {
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadMore = useEffectEvent(onLoadMore);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!batch || !sentinel) return;

    let active = true;
    const observer = new IntersectionObserver(
      (entries) => {
        if (!active || !entries.at(-1)?.isIntersecting) return;
        active = false;
        loadMore();
      },
      { rootMargin: "0px 0px 100px 0px" },
    );

    // Require a new scroll for each batch, even if the button stays in view.
    const observe = () => observer.observe(sentinel);
    window.addEventListener("scroll", observe, { once: true, passive: true });
    return () => {
      active = false;
      window.removeEventListener("scroll", observe);
      observer.disconnect();
    };
  }, [batch]);

  return sentinelRef;
}
