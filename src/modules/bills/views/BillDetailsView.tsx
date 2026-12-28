"use client";

import { type FormEvent, useRef, useState } from "react";
import Alert from "@mui/material/Alert";
import Card from "@mui/material/Card";
import Button from "@/components/Button";
import TextField from "@/components/TextField";
import { useFetchBill } from "@/hooks/useBills";
import { getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import type { AppService } from "@/lib/interfaces/services";
import type { Biller, BillerField } from "@/services/bills.service";
import { useBillStore } from "@/store/bill-store";
import BillerAvatar from "../components/BillerAvatar";

const isFilledIn = ({ pattern }: BillerField, value: string) => new RegExp(pattern).test(value);

interface BillDetailsViewProps {
  service: AppService;
  biller: Biller;
  onChangeBiller: () => void;
  /** The bill is in the bill store. */
  onFetched: () => void;
}

/** Asks for what this company needs to find the customer. The server checks it again. */
export default function BillDetailsView({ service, biller, onChangeBiller, onFetched }: BillDetailsViewProps) {
  const { inputs, setInput, setBill } = useBillStore();
  const [showErrors, setShowErrors] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const isLocked = useRef(false);
  const { mutateAsync, isPending, error, reset } = useFetchBill();
  const apiError = error ? getApiError(error) : null;

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (isLocked.current) return;
    const wrong = biller.fields.find((field) => !isFilledIn(field, inputs[field.name] ?? ""));
    if (wrong) {
      setShowErrors(true);
      formRef.current?.querySelector<HTMLInputElement>(`[name="${wrong.name}"]`)?.focus();
      return;
    }
    isLocked.current = true;
    try {
      const bill = await mutateAsync({ service: service.slug, billerId: biller.id, inputs });
      // An answer for a company or number that has been changed since is dropped.
      const current = useBillStore.getState();
      if (current.biller?.id !== biller.id || current.inputs !== inputs) return;
      setBill(bill);
      onFetched();
    } catch {
      // Shown from `error`.
    } finally {
      isLocked.current = false;
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-4 p-4">
      <Card className="flex flex-wrap items-center gap-3 p-4">
        <BillerAvatar name={biller.name} />
        <div className="min-w-0 flex-1 basis-32">
          <h2 className="break-words text-base font-semibold text-on-surface">{biller.name}</h2>
          {biller.region && <p className="text-sm text-on-surface-variant">{biller.region}</p>}
        </div>
        <Button size="sm" className="text-primary" onClick={onChangeBiller} disabled={isPending}>
          Change
        </Button>
      </Card>

      <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex flex-col gap-5 pt-2">
        {biller.fields.map((field) => {
          const value = inputs[field.name] ?? "";
          return (
            <TextField
              key={field.name}
              name={field.name}
              label={field.label}
              value={value}
              onChange={(event) => {
                if (error) reset();
                const typed = event.target.value.toUpperCase();
                setInput(field.name, field.keyboard === "numeric" ? typed.replace(/\D/g, "") : typed.trimStart());
              }}
              inputMode={field.keyboard === "numeric" ? "numeric" : "text"}
              autoCapitalize="characters"
              autoComplete="off"
              enterKeyHint="go"
              maxLength={field.maxLength}
              readOnly={isPending}
              helperText={field.hint}
              error={showErrors && !isFilledIn(field, value) ? field.hint : undefined}
              className="text-lg font-semibold tabular-nums"
            />
          );
        })}

        {apiError && (
          <Alert severity="error">
            {apiError.message ?? getGeneralErrorMessage(apiError) ?? "Couldn't get this bill. Try again."}
          </Alert>
        )}

        <Button type="submit" variant="primary" size="lg" fullWidth loading={isPending} aria-busy={isPending}>
          Continue
        </Button>
      </form>
    </div>
  );
}
