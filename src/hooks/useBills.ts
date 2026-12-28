import { useMutation, useQuery } from "@tanstack/react-query";
import { fetchBill, getBillers } from "@/services/bills.service";

export const useBillers = (service: string) =>
  useQuery({ queryKey: ["billers", service], queryFn: () => getBillers(service), networkMode: "always" });

/** Offline it fails at once instead of waiting for a connection. */
export const useFetchBill = () => useMutation({ mutationFn: fetchBill, networkMode: "always" });
