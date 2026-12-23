import httpClient from "@/lib/clients/httpClient";

export async function allBanners() {
  const { data } = await httpClient.get("/banners");
  return data;
}
