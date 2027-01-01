"use client";

import ButtonBase from "@mui/material/ButtonBase";
import { useNavigation } from "@/hooks/useNavigate";
import { pathOfService } from "@/lib/appServices";
import type { AppService } from "@/lib/interfaces/services";
import ServiceIcon from "./ServiceIcon";

function ServiceTile({ service, onClick }: { service: AppService; onClick: () => void }) {
  return (
    <ButtonBase
      onClick={onClick}
      className="flex w-full flex-col items-center justify-start gap-1.5 rounded-xl px-0.5 py-2 hover:bg-surface-1"
    >
      <span className="flex h-[48px] w-[48px] items-center justify-center rounded-2xl bg-primary-container text-on-primary-container">
        <ServiceIcon name={service.icon} />
      </span>
      <span className="w-full break-words text-center text-xs font-medium leading-tight text-on-surface">
        {service.name}
      </span>
      {service.discountLabel && (
        <span className="w-full break-words text-center text-xs font-medium leading-tight text-success">
          {service.discountLabel}
        </span>
      )}
    </ButtonBase>
  );
}

interface ServicesGridProps {
  services: AppService[];
  /** Runs before the service opens, for example to close the dialog the grid is in. */
  onOpen?: () => void;
}

/** Service tiles that open their page. */
export default function ServicesGrid({ services, onOpen }: ServicesGridProps) {
  const { navigate } = useNavigation();

  const open = (service: AppService) => {
    onOpen?.();
    navigate(pathOfService(service));
  };

  return (
    // As many columns as fit. `ch` follows the phone's text size, so large names get wider tiles, not broken words.
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(max(4.25rem,9ch),1fr))] gap-1 text-xs">
      {services.map((service) => (
        <li key={service.slug} className="flex">
          <ServiceTile service={service} onClick={() => open(service)} />
        </li>
      ))}
    </ul>
  );
}
