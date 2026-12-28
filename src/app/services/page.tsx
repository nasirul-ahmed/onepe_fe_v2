"use client";

import ContentLayout from "@/components/ContentLayout";
import ServiceCategories from "@/components/ServiceCategories";
import ServicesState from "@/components/ServicesState";

export default function ServicesPage() {
  return (
    <ContentLayout>
      <ServicesState>{(services) => <ServiceCategories services={services} />}</ServicesState>
    </ContentLayout>
  );
}
