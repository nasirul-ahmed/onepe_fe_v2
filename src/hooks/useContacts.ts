"use client";

import { Capacitor } from "@capacitor/core";
import { Contacts } from "@capacitor-community/contacts";
import { cleanPhoneNumber } from "@/lib/utils";

export interface SelectedContact {
  name: string;
  phone: string;
}

const toSelectedContact = (name?: string | null, phone?: string | null): SelectedContact => ({
  name: name ?? "",
  phone: cleanPhoneNumber(phone ?? ""),
});

/** Android never settles this when the user backs out of the picker, so don't show a busy state for it. */
async function pickNativeContact(): Promise<SelectedContact | null> {
  let permission = await Contacts.checkPermissions();
  if (permission.contacts !== "granted") permission = await Contacts.requestPermissions();
  if (permission.contacts === "denied") throw new Error("Contact access denied");

  const { contact } = await Contacts.pickContact({ projection: { name: true, phones: true } });
  if (!contact) return null;
  return toSelectedContact(contact.name?.display ?? contact.name?.given, contact.phones?.[0]?.number);
}

async function pickWebContact(): Promise<SelectedContact | null> {
  try {
    const [contact] = (await navigator.contacts?.select(["name", "tel"], { multiple: false })) ?? [];
    return contact ? toSelectedContact(contact.name?.[0], contact.tel?.[0]) : null;
  } catch (error) {
    if (error instanceof Error && error.name === "AbortError") return null; // the user backed out
    throw error;
  }
}

/** Picks one number from the phone's contacts. Rejects when contacts can't be opened, for example without permission. */
export function useContactPicker() {
  const isNative = Capacitor.isNativePlatform();
  const isSupported =
    isNative || (typeof window !== "undefined" && "contacts" in navigator && "ContactsManager" in window);

  return { isSupported, pickContact: isNative ? pickNativeContact : pickWebContact };
}
