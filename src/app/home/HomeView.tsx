"use client";
import ContentLayout from "@/components/ContentLayout";
import React, { useState } from "react";
import Wallet from "@/components/Wallet";
import CarouselItem from "@/components/CarouselItem";
import Carousel from "@/components/Carousel";
import TransactionHistory from "@/components/TransactionHistory";
import styles from "@/styles/pages/home.module.css";
import { cn, groupByCategory } from "@/lib/utils";
import ServicesGrid from "@/components/ServicesGrid";
import { useBanners } from "@/hooks/useBanners";
import DynamicBanner from "@/components/banners/DynamicBanner";
import { BaseBanner } from "@/types/banner";
import SectionHeader from "@/components/SectionHeader";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { useAppServices } from "@/hooks/useAppServices";
import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import { AppService } from "@/lib/interfaces/services";
import config from "@/config/config.json";
import { ServicesCategory } from "@/components/modals/AllServicesModal";

export default function HomeView() {
  const { navigate } = useNavigation();
  const { data: banners } = useBanners();
  const [isServicesModalOpen, setServicesModalOpen] = useState(false);
  const openModal = useAppStore().openModal;

  const { data: initialServices } = useAppServices();

  const services =
    initialServices?.length > 0
      ? initialServices
      : (config.appServices satisfies AppService[]);

  return (
    <ContentLayout>
      <div className={styles.container}>
        {/* Promotional Banners */}
        {banners?.items && banners.items.length > 0 && (
          <div className="w-full">
            <Carousel
              autoPlay
              loop={true}
              interval={5000}
              showControls={false}
              showArrows={false}
              showDots={false}
              className={cn(styles.carouselWrapper, "rounded-2xl")}
              itemClassName="h-full"
            >
              {banners?.items?.map((banner: BaseBanner, index: number) => {
                return (
                  <CarouselItem key={index}>
                    <DynamicBanner banner={banner} />
                  </CarouselItem>
                );
              })}
            </Carousel>
          </div>
        )}

        {/* Wallet Section */}
        <div>
          <Wallet />
        </div>

        {/* Available Services - Now received as props */}
        <div>
          <SectionHeader
            title="Recharge & Services"
            trailing={
              <button
                onClick={() =>
                  openModal(MODAL_TYPES.SHOW_ALL_SERVICES, {
                    title: "All Services",
                    size: "md",
                    services: groupByCategory(
                      services,
                    ) as unknown as ServicesCategory[],
                  })
                }
                className="min-h-11 pl-4 text-sm text-primary font-medium hover:underline"
              >
                See All
              </button>
            }
          />
          <ServicesGrid
            isModalOpen={isServicesModalOpen}
            services={initialServices?.services || []}
            onOpenModal={() => setServicesModalOpen(true)}
            onCloseModal={() => setServicesModalOpen(false)}
          />
        </div>

        {/* Recent Transactions */}
        <div>
          <SectionHeader
            title="Transaction History"
            trailing={
              <button
                onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}
                className="min-h-11 pl-4 text-sm text-primary font-medium hover:underline"
              >
                See All
              </button>
            }
          />
          <TransactionHistory />
        </div>
      </div>
    </ContentLayout>
  );
}
