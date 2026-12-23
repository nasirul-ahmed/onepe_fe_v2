import httpClient from "@/lib/clients/httpClient";
import { Contact } from "@/store/recharge-store";

export interface NotificationPreferences {
  channels: Record<string, boolean>;
  categories: Record<string, boolean>;
}

export interface UserPreference {
  preferredLanguage: string;
  preferredCurrency: string;
  theme: string;
  notificationPreferences: NotificationPreferences;
  savedContacts: Contact[];
}

export async function getUserPreference(): Promise<UserPreference> {
  const { data } = await httpClient.get<UserPreference>("/user/preference");
  return data;
}

/** The backend merges these into the saved preferences, but requires both groups to be present. */
export async function updateNotificationPreferences(
  changes: Partial<NotificationPreferences>,
): Promise<UserPreference> {
  const { data } = await httpClient.patch<UserPreference>("/user/preference", {
    notificationPreferences: { channels: {}, categories: {}, ...changes },
  });
  return data;
}

export async function addNewContact(
  contact: Partial<Contact>,
): Promise<UserPreference> {
  const { data } = await httpClient.post<UserPreference>(
    "/user/preference/contacts",
    contact,
  );
  return data;
}

export async function deleteContact(phone: string) {
  const { data } = await httpClient.delete(`user/preference/contacts/${phone}`);
  return data;
}
