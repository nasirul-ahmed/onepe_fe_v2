"use client";

import { Languages } from "lucide-react";
import Button from "@/components/Button";
import MessagePage from "@/components/MessagePage";
import { useNavigation } from "@/hooks/useNavigate";

export default function SelectLanguagePage() {
  const { goBack } = useNavigation();

  return (
    <MessagePage
      icon={Languages}
      title="More languages are coming"
      level="h1"
      message="OnePe is in English for now. You'll be able to choose your language here."
      action={
        <Button variant="primary" onClick={goBack}>
          Go back
        </Button>
      }
    />
  );
}
