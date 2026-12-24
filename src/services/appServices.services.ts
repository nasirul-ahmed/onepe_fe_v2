import httpClient from "@/lib/clients/httpClient";
import type { AppService } from "@/lib/interfaces/services";

/** The services switched on in the backend, in display order. */
export async function getAllServices(): Promise<AppService[]> {
  const { data } = await httpClient.get<{ services: AppService[] }>("/app-services");
  return data.services;
}
