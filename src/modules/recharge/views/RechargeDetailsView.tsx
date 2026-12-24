"use client";

import { type ChangeEvent, type FormEvent, useEffect, useRef, useState } from "react";
import IconButton from "@mui/material/IconButton";
import { BookUser, History } from "lucide-react";
import Button from "@/components/Button";
import EmptyState from "@/components/EmptyState";
import ErrorState from "@/components/ErrorState";
import SectionHeader from "@/components/SectionHeader";
import SkeletonList from "@/components/SkeletonList";
import TextField from "@/components/TextField";
import { useUserProfile } from "@/hooks/useAuth";
import { useContactPicker } from "@/hooks/useContacts";
import { useDetectOperatorCircle } from "@/hooks/useRecharge";
import { useAddContact, useUserPrefs } from "@/hooks/useUserPrefs";
import { getApiError, getGeneralErrorMessage } from "@/lib/apiError";
import { cleanPhoneNumber, isMobileNumber, toMobileDigits } from "@/lib/utils";
import { SHEET_TYPES, useAppStore } from "@/store/app-store";
import { type Contact, useRechargeStore } from "@/store/recharge-store";
import ContactCard from "../components/ContactCard";

interface RechargeDetailsViewProps {
  /** The number and its operator are in the recharge store. */
  onNext: () => void;
}

const MOBILE_LENGTH = 10;
const INVALID_NUMBER = "Enter a 10-digit mobile number that starts with 6, 7, 8 or 9.";
const CONTACTS_UNAVAILABLE =
  "Couldn't open your contacts. Allow contact access in your phone's settings, or type the number.";
const LOOKUP_FAILED = "We couldn't find the operator for this number. Check it and try again.";

export const RechargeDetailsView = ({ onNext }: RechargeDetailsViewProps) => {
  const [phone, setPhone] = useState("");
  const [lookingUp, setLookingUp] = useState<string | null>(null);
  const [error, setError] = useState<string>();
  const inputRef = useRef<HTMLInputElement>(null);
  /**
   * The lookup whose answer still counts. Cleared when the number changes or the screen closes, so late answers
   * are dropped. A ref, because two quick taps both see the old `lookingUp`.
   */
  const activeLookup = useRef<{ number: string } | null>(null);
  /** The name the phone's contact list gave us, kept in case the lookup has to be retried. */
  const pickedContact = useRef<{ name: string; phone: string } | null>(null);

  const openSheet = useAppStore((state) => state.openSheet);
  const setSelectedContact = useRechargeStore((state) => state.setSelectedContact);
  const resetPlan = useRechargeStore((state) => state.resetPlan);

  const { data: user, isLoading: isUserLoading } = useUserProfile();
  const { data: preferences, isLoading, isError, isFetching, refetch } = useUserPrefs();
  const { mutate: saveContact } = useAddContact();
  const { mutateAsync: detectOperator } = useDetectOperatorCircle();
  const { pickContact, isSupported: canPickContact } = useContactPicker();

  const ownPhone = cleanPhoneNumber(user?.phone ?? "");
  const ownName = [user?.firstName, user?.lastName].filter(Boolean).join(" ");
  const savedContacts = preferences?.savedContacts ?? [];
  const recentContacts = savedContacts.filter((contact) => contact.phone !== ownPhone);

  useEffect(
    () => () => {
      activeLookup.current = null;
    },
    [],
  );

  const getName = (number: string) => {
    if (number === pickedContact.current?.phone) return pickedContact.current.name;
    if (number === ownPhone) return ownName;
    return savedContacts.find((contact) => contact.phone === number)?.name;
  };

  const showError = (message: string) => {
    setError(message);
    // The number may have been tapped further down the page.
    inputRef.current?.scrollIntoView({ block: "center" });
  };

  /** Called once per number chosen, never from an effect: each call costs a lookup and may save a contact. */
  const lookUp = async (number: string) => {
    if (number === activeLookup.current?.number) return;
    if (!isMobileNumber(number)) return showError(INVALID_NUMBER);

    const lookup = { number };
    activeLookup.current = lookup;
    setLookingUp(number);
    setError(undefined);

    try {
      const { operatorId, circle } = await detectOperator(number);
      if (activeLookup.current !== lookup) return;

      const contact: Contact = { name: getName(number), phone: number, operator: operatorId, circle };
      resetPlan(); // a plan picked earlier may belong to another operator
      setSelectedContact(contact);
      if (!savedContacts.some((saved) => saved.phone === number)) saveContact(contact);
      onNext(); // stays busy until the next step opens, so a second tap does nothing
    } catch (cause) {
      if (activeLookup.current !== lookup) return;
      activeLookup.current = null;
      setLookingUp(null);
      showError(getGeneralErrorMessage(getApiError(cause)) ?? LOOKUP_FAILED);
    }
  };

  const chooseNumber = (number: string) => {
    setPhone(number);
    lookUp(number);
  };

  const handleTyping = (event: ChangeEvent<HTMLInputElement>) => {
    const digits = toMobileDigits(event.target.value);
    if (digits === phone) return;

    activeLookup.current = null;
    setLookingUp(null);
    setError(undefined);
    setPhone(digits);
    if (digits.length === MOBILE_LENGTH) lookUp(digits);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    lookUp(phone);
  };

  const handlePickContact = async () => {
    try {
      // On Android this never settles when the user cancels, so nothing may wait for it.
      const contact = await pickContact();
      if (!contact) return;
      pickedContact.current = contact;
      chooseNumber(contact.phone);
    } catch {
      showError(CONTACTS_UNAVAILABLE);
    }
  };

  const renderRecentContacts = () => {
    if (isLoading) return <SkeletonList count={3} />;
    if (isError && !preferences) {
      return (
        <ErrorState message="Couldn't load your recent numbers." onRetry={() => refetch()} isRetrying={isFetching} />
      );
    }
    if (recentContacts.length === 0) {
      return <EmptyState icon={History} message="Numbers you recharge will appear here." />;
    }
    return (
      <ul className="grid gap-2 md:grid-cols-2">
        {recentContacts.map((contact) => (
          <li key={contact.phone}>
            <ContactCard
              name={contact.name}
              phone={contact.phone}
              isBusy={lookingUp === contact.phone}
              onClick={() => chooseNumber(contact.phone)}
              onOptions={() => openSheet(SHEET_TYPES.CONTACT_OPTIONS, { ...contact })}
            />
          </li>
        ))}
      </ul>
    );
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex w-full max-w-2xl flex-col gap-6 p-4">
        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3">
          <TextField
            ref={inputRef}
            label="Mobile Number"
            name="mobile-number"
            type="tel"
            inputMode="numeric"
            enterKeyHint="go"
            autoComplete="off"
            value={phone}
            onChange={handleTyping}
            error={error}
            className="text-xl font-semibold tabular-nums"
            startAdornment="+91"
            endAdornment={
              canPickContact && (
                <IconButton onClick={handlePickContact} edge="end" aria-label="Pick from contacts">
                  <BookUser size={24} />
                </IconButton>
              )
            }
          />
          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={phone.length !== MOBILE_LENGTH || !!lookingUp}
            aria-busy={!!lookingUp}
          >
            {lookingUp ? "Finding operator..." : "View plans"}
          </Button>
        </form>

        {(isUserLoading || ownPhone) && (
          <section className="flex flex-col gap-3">
            <SectionHeader title="My Number" />
            {isUserLoading ? (
              <SkeletonList count={1} />
            ) : (
              <ContactCard
                name={ownName}
                phone={ownPhone}
                isBusy={lookingUp === ownPhone}
                onClick={() => chooseNumber(ownPhone)}
              />
            )}
          </section>
        )}

        <section className="flex flex-col gap-3">
          <SectionHeader title="Recent Numbers" />
          {renderRecentContacts()}
        </section>
      </div>
    </div>
  );
};
