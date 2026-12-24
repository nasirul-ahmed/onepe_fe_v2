import { useQuery } from "@tanstack/react-query";
import { APP_SERVICES, hasServicePage } from "@/lib/appServices";
import { getAllServices } from "@/services/appServices.services";

/** Services to show. The app's own list stands in while loading, on failure, or if the server has none. */
export function useAppServices() {
  const { data } = useQuery({ queryKey: ["app-services"], queryFn: getAllServices });
  const services = data?.filter(hasServicePage) ?? [];
  return services.length > 0 ? services : APP_SERVICES;
}
