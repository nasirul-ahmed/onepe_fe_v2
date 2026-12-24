import { useQuery } from "@tanstack/react-query";
import { getHomeBanners } from "@/services/banners.services";

export function useHomeBanners() {
  return useQuery({ queryKey: ["app-banners"], queryFn: getHomeBanners });
}
