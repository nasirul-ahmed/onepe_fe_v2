"use client";

import { Bell } from "lucide-react";
import Button from "@/components/Button";
import MessagePage from "@/components/MessagePage";
import { ROUTE_PATHS } from "@/config/routes";
import { useNavigation } from "@/hooks/useNavigate";

// TODO(M11.3): list GET /notifications here once the backend has it. Until then the page is honestly empty;
// never put sample payments here, because users read them as real money.
export default function NotificationsPage() {
  const { navigate } = useNavigation();

  return (
    <MessagePage
      icon={Bell}
      title="No notifications"
      message="There's nothing here yet. Your payments and recharges are listed in History."
      action={
        <>
          <Button variant="outline" onClick={() => navigate(ROUTE_PATHS.TRANSACTIONS)}>
            Open History
          </Button>
          <Button className="text-primary" onClick={() => navigate(ROUTE_PATHS.MANAGE_NOTIFICATIONS)}>
            Notification settings
          </Button>
        </>
      }
    />
  );
}
