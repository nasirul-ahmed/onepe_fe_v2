"use client";

import Skeleton from "@mui/material/Skeleton";
import { useHomeBanners } from "@/hooks/useBanners";
import { cn } from "@/lib/utils";
import DynamicBanner, { canShowBanner } from "./DynamicBanner";

/**
 * Home promotions, swiped with native scrolling. The next banner peeks in to show there are more. They don't
 * move by themselves, so nobody loses the one they are reading. Promotions are optional: on failure, show nothing.
 */
export default function BannerCarousel() {
  const { data, isLoading } = useHomeBanners();

  if (isLoading) return <Skeleton variant="rounded" height="auto" className="min-h-40 rounded-2xl sm:min-h-48" aria-hidden="true" />;

  const banners = data?.filter(canShowBanner) ?? [];
  if (banners.length === 0) return null;
  const hasMore = banners.length > 1;

  return (
    <section aria-label="Offers">
      <ul
        // Focusable, so the arrow keys can scroll it.
        tabIndex={hasMore ? 0 : undefined}
        className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto rounded-2xl"
      >
        {banners.map((banner) => (
          <li key={banner.id} className={cn("flex shrink-0 snap-start", hasMore ? "w-[88%] sm:w-[48%]" : "w-full")}>
            <DynamicBanner banner={banner} />
          </li>
        ))}
      </ul>
    </section>
  );
}
