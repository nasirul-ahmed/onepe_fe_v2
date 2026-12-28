import type { AppService } from "@/lib/interfaces/services";

/** What people call the company behind each kind of bill. Keys are the `billerCategory` values from the CMS. */
const BILLER_NAMES: Record<string, string> = {
  dth: "DTH operator",
  electricity: "electricity board",
  water: "water board",
  gas: "gas provider",
  fastag: "FASTag bank",
  "credit-card": "credit card bank",
  insurance: "insurance company",
  education: "school or college",
  "loan-emi": "lender",
};

/** Used in "Select your …" and "Search …". A category added later in the CMS falls back to the service's name. */
export const getBillerName = ({ billerCategory, name }: AppService) =>
  BILLER_NAMES[billerCategory ?? ""] ?? `${name} provider`;
