"use client";

import { Clock } from "lucide-react";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";
import { findServiceBySlug } from "@/lib/appServices";
import Button from "./Button";
import MessagePage from "./MessagePage";

export default function ComingSoon({ slug }: { slug: string }) {
  const { navigate } = useNavigation();
  const name = findServiceBySlug(slug)?.name ?? "This service";

  return (
    <MessagePage
      icon={Clock}
      title="Coming soon"
      message={`${name} isn't available in OnePe yet. We're working on it.`}
      action={
        <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.SERVICES)}>
          See other services
        </Button>
      }
    />
  );
}
