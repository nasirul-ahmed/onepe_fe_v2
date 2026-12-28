"use client";

import Button from "@/components/Button";
import ServiceCategories from "@/components/ServiceCategories";
import ServicesState from "@/components/ServicesState";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useAppStore } from "@/store/app-store";

export default function AllServicesModal() {
  const { navigate } = useNavigation();
  const closeModal = useAppStore((state) => state.closeModal);

  const goToServicesPage = () => {
    closeModal();
    navigate(ROUTE_PATHS.SERVICES);
  };

  return (
    <div className="flex flex-col gap-4 pt-4">
      <ServicesState>{(services) => <ServiceCategories services={services} onOpen={closeModal} />}</ServicesState>
      <Button onClick={goToServicesPage} className="self-center">
        Go to all services page
      </Button>
    </div>
  );
}
