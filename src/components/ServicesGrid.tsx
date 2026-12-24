"use client";

import ButtonBase from "@mui/material/ButtonBase";
import ROUTES, { RouteUtils } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { isServiceAvailable } from "@/lib/appServices";
import type { AppService } from "@/lib/interfaces/services";
import { cn } from "@/lib/utils";
import ServiceIcon from "./ServiceIcon";

interface ServiceTileProps {
  service: AppService;
  onClick: () => void;
}

function ServiceTile({ service, onClick }: ServiceTileProps) {
  const isAvailable = isServiceAvailable(service.slug);

  return (
    <ButtonBase
      onClick={onClick}
      className="flex w-full flex-col items-center justify-start gap-1.5 rounded-xl px-0.5 py-2 hover:bg-surface-1"
    >
      <span
        className={cn(
          "flex h-[48px] w-[48px] items-center justify-center rounded-2xl",
          isAvailable ? "bg-primary-container text-on-primary-container" : "bg-surface-2 text-on-surface-variant",
        )}
      >
        <ServiceIcon slug={service.slug} />
      </span>
      <span className="w-full break-words text-center text-xs font-medium leading-tight text-on-surface">
        {service.name}
      </span>
      {!isAvailable && <span className="text-xs leading-none text-on-surface-variant">Soon</span>}
    </ButtonBase>
  );
}

interface ServicesGridProps {
  services: AppService[];
  /** Runs before the service opens, for example to close the dialog the grid is in. */
  onOpen?: () => void;
}

/** Service tiles that open their page. Services that aren't built yet say "Soon" before the user taps. */
export default function ServicesGrid({ services, onOpen }: ServicesGridProps) {
  const { navigate } = useNavigation();

  const open = (slug: string) => {
    onOpen?.();
    navigate(RouteUtils.build(ROUTES.SERVICE_ENTITY, { slug }));
  };

  return (
    // Four columns on the narrowest phones, more as there is room.
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(4.25rem,1fr))] gap-1">
      {services.map((service) => (
        <li key={service.slug} className="flex">
          <ServiceTile service={service} onClick={() => open(service.slug)} />
        </li>
      ))}
    </ul>
  );
}
