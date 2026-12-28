"use client";

import { Suspense } from "react";
import { CircleSlash, Download } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import Button from "@/components/Button";
import ErrorState from "@/components/ErrorState";
import MessagePage from "@/components/MessagePage";
import SkeletonList from "@/components/SkeletonList";
import { ROUTE_PATHS } from "@/config/routes";
import { useAppServices } from "@/hooks/useAppServices";
import { useNavigation } from "@/hooks/useNavigate";
import { findService, slugFromUrl } from "@/lib/appServices";
import OrderStatusView from "@/modules/orders/OrderStatusView";
import { getServiceScreen } from "./factory";

/** Opens the service named in the address, with the screen the server says it uses. */
export default function ServiceView() {
  const { navigate } = useNavigation();
  const slug = slugFromUrl(usePathname(), useSearchParams());
  const orderId = useSearchParams().get("orderId");
  const { services, isError, isFetching, isUpToDate, refetch } = useAppServices();
  const service = findService(services, slug);

  if (!service) {
    // The status of a payment already made stays reachable after its service was switched off.
    if (orderId) return <OrderStatusView orderId={orderId} onDone={() => navigate(ROUTE_PATHS.HOME)} />;
    if (isError) {
      return (
        <ErrorState message="Couldn't open this service." onRetry={() => refetch()} isRetrying={isFetching} />
      );
    }
    if (!isUpToDate && isFetching) return <SkeletonList count={5} />;
    return (
      <MessagePage
        icon={CircleSlash}
        title="Not available right now"
        message="This service is switched off at the moment. Your money and your history are not affected."
        action={
          <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.SERVICES)}>
            See all services
          </Button>
        }
      />
    );
  }

  const Screen = getServiceScreen(service.screen);
  if (!Screen) {
    return (
      <MessagePage
        icon={Download}
        title="Update OnePe"
        message={`${service.name} is new. Install the latest version of OnePe to use it.`}
        action={
          <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.SERVICES)}>
            See other services
          </Button>
        }
      />
    );
  }
  return (
    <Suspense fallback={<SkeletonList count={5} />}>
      <Screen key={service.slug} service={service} />
    </Suspense>
  );
}
