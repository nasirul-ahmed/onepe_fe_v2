import httpClient from "@/lib/clients/httpClient";
import type { BaseBanner } from "@/types/banner";
import type { Paginated } from "@/types/paginated";

/** Live Home banners. Without the filters the API also returns switched-off ones. */
export async function getHomeBanners(): Promise<BaseBanner[]> {
  const { data } = await httpClient.get<Paginated<BaseBanner>>("/banners", {
    params: { isActive: true, position: "top" },
  });
  return [...data.items].sort((a, b) => b.priority - a.priority);
}
