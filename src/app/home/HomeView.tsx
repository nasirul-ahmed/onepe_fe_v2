"use client";

import Card from "@mui/material/Card";
import BannerCarousel from "@/components/banners/BannerCarousel";
import Button from "@/components/Button";
import ContentLayout from "@/components/ContentLayout";
import SectionHeader from "@/components/SectionHeader";
import ServicesGrid from "@/components/ServicesGrid";
import ServicesState from "@/components/ServicesState";
import Wallet from "@/components/Wallet";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { MODAL_TYPES, useAppStore } from "@/store/app-store";
import { useAuthStore } from "@/store/auth-store";
import RecentTransactions from "./RecentTransactions";
import RewardsStrip from "./RewardsStrip";

const SERVICES_SHOWN = 8;

export default function HomeView() {
  const { navigate } = useNavigation();
  const openModal = useAppStore((state) => state.openModal);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  return (
    <ContentLayout>
      <div className="flex flex-col gap-6">
        <Wallet />

        <section className="flex flex-col gap-1">
          <SectionHeader
            title="Recharge & Services"
            trailing={
              <Button
                size="sm"
                aria-label="See all services"
                className="text-primary"
                onClick={() => openModal(MODAL_TYPES.SHOW_ALL_SERVICES, { title: "All Services", size: "md" })}
              >
                See all
              </Button>
            }
          />
          <ServicesState>
            {(services) => (
              <Card className="p-2">
                <ServicesGrid services={services.slice(0, SERVICES_SHOWN)} />
              </Card>
            )}
          </ServicesState>
        </section>

        {isAuthenticated && <RewardsStrip />}

        <BannerCarousel />

        {isAuthenticated && (
          <section className="flex flex-col gap-1">
            <SectionHeader
              title="Recent transactions"
              trailing={
                <Button
                  size="sm"
                  aria-label="See all transactions"
                  className="text-primary"
                  onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}
                >
                  See all
                </Button>
              }
            />
            <RecentTransactions />
          </section>
        )}
      </div>
    </ContentLayout>
  );
}
