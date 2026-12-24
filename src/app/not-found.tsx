"use client";

import { SearchX } from "lucide-react";
import Button from "@/components/Button";
import MessagePage from "@/components/MessagePage";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";

export default function NotFound() {
  const { navigate } = useNavigation();

  return (
    <MessagePage
      icon={SearchX}
      title="Page not found"
      message="This page doesn't exist or has moved."
      action={
        <Button variant="primary" onClick={() => navigate(ROUTE_PATHS.HOME)}>
          Go to Home
        </Button>
      }
    />
  );
}
