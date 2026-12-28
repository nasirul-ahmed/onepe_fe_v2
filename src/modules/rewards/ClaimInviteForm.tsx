"use client";

import { type FormEvent, useState } from "react";
import Card from "@mui/material/Card";
import Button from "@/components/Button";
import TextField from "@/components/TextField";
import { useClaimInvite } from "@/hooks/useRewards";
import { getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import { useAppStore } from "@/store/app-store";
import { toInviteCode } from "@/store/invite-store";

const CODE_LENGTH = 7;

/** For new users who got a code by word of mouth instead of a link. */
export default function ClaimInviteForm() {
  const showSnackbar = useAppStore((state) => state.showSnackbar);
  const [text, setText] = useState("");
  const { mutate, isPending, error, reset } = useClaimInvite();
  const code = toInviteCode(text);
  const apiError = error && getApiError(error);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (code && !isPending) mutate(code, { onSuccess: () => showSnackbar("Invite accepted") });
  };

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} noValidate className="flex flex-wrap items-start gap-3">
        <div className="min-w-0 flex-1 basis-48 pt-2">
          <TextField
            label="Did a friend invite you?"
            name="invite-code"
            placeholder="Their code"
            autoCapitalize="characters"
            autoComplete="off"
            maxLength={CODE_LENGTH}
            value={text}
            onChange={(event) => {
              if (error) reset();
              setText(event.target.value.toUpperCase());
            }}
            error={apiError ? (getGeneralErrorMessage(apiError) ?? apiError.message) : undefined}
            className="tracking-widest"
          />
        </div>
        <Button type="submit" variant="outline" size="lg" className="mt-2" disabled={!code || isPending}>
          {isPending ? "Checking..." : "Use code"}
        </Button>
      </form>
    </Card>
  );
}
