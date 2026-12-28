"use client";

import type { ReactNode } from "react";
import Card from "@mui/material/Card";
import Skeleton from "@mui/material/Skeleton";
import { LayoutGrid } from "lucide-react";
import { useAppServices } from "@/hooks/useAppServices";
import type { AppService } from "@/lib/interfaces/services";
import EmptyState from "./EmptyState";
import ErrorState from "./ErrorState";

/** The services, or why there are none to show yet. */
export default function ServicesState({ children }: { children: (services: AppService[]) => ReactNode }) {
  const { services, isLoading, isError, isFetching, refetch } = useAppServices();

  if (services.length > 0) return children(services);
  return (
    <Card className="p-2">
      {isLoading && (
        <div role="status" aria-label="Loading services" className="grid grid-cols-4 gap-2 p-2">
          {Array.from({ length: 8 }, (_, index) => (
            <div key={index} className="flex flex-col items-center gap-2 py-2">
              <Skeleton variant="rounded" width={48} height={48} />
              <Skeleton width="70%" height={12} />
            </div>
          ))}
        </div>
      )}
      {isError && (
        <ErrorState message="Couldn't load the services." onRetry={() => refetch()} isRetrying={isFetching} />
      )}
      {!isLoading && !isError && <EmptyState icon={LayoutGrid} message="No services are available right now." />}
    </Card>
  );
}
