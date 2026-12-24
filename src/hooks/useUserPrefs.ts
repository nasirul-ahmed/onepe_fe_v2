import {
  addNewContact,
  deleteContact,
  getUserPreference,
  updateNotificationPreferences,
} from "@/services/user.services";
import { Contact } from "@/store/recharge-store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export function useUserPrefs() {
  return useQuery({
    queryKey: ["userPreferences", "userPreference"],
    queryFn: () => getUserPreference(),
  });
}

export function useUpdateNotificationPreferences() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateNotificationPreferences,
    // The response is the saved state, so the switches show what the server holds.
    onSuccess: (saved) =>
      queryClient.setQueryData(["userPreferences", "userPreference"], saved),
  });
}

export function useAddContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (contact: Partial<Contact>) => addNewContact(contact),
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["userPreferences", "userPreference"],
      });
    },
    onError: (error) => {
      console.error(error);
    },
  });
}

export function useDeleteContact() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (phone: string) => deleteContact(phone),
    networkMode: "always", // offline fails at once instead of waiting for a connection
    onSuccess: (response) => {
      queryClient.invalidateQueries({
        queryKey: ["userPreferences", "userPreference"],
      });
    },
    onError: (error) => {
      console.error(error);
    },
  });
}
