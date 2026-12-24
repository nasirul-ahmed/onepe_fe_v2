"use client";

import ContentLayout from "@/components/ContentLayout";
import ServiceCategories from "@/components/ServiceCategories";
import { useAppServices } from "@/hooks/useAppServices";

export default function ServicesPage() {
  const services = useAppServices();

  return (
    <ContentLayout>
      <ServiceCategories services={services} />
    </ContentLayout>
  );
}
