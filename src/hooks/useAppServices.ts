import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AppService } from "@/lib/interfaces/services";
import { getAllServices } from "@/services/appServices.services";

const SAVED_KEY = "onepe_services";

function readSaved(): AppService[] | undefined {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVED_KEY) ?? "null");
    return Array.isArray(saved) ? saved : undefined;
  } catch {
    return undefined; // unreadable storage: wait for the server
  }
}

async function fetchAndSave() {
  const services = await getAllServices();
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(services));
  } catch {
    // A full or blocked storage only costs the quick start.
  }
  return services;
}

/**
 * The services staff have switched on. The last list is kept on the device, so Home is complete at once and offline.
 * It may be out of date for a moment, which is safe: the server refuses payments for a service that is off.
 */
export function useAppServices() {
  const [saved] = useState(readSaved);
  const { data, isError, isFetching, refetch } = useQuery({
    queryKey: ["app-services"],
    queryFn: fetchAndSave,
    networkMode: "always",
  });
  const services = data ?? saved;
  return {
    services: services ?? [],
    isLoading: !services && !isError,
    isError: !services && isError,
    isFetching,
    /** True once the server has answered, so a missing service really is off. */
    isUpToDate: !!data,
    refetch,
  };
}
