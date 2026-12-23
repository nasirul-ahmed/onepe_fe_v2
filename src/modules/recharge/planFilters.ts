import { MobileRechargePlan } from "@/lib/interfaces/recharge.interface";

/** Bounds are inclusive and in rupees, like plan amounts. */
export const PRICE_RANGES = [
  { id: "under-200", label: "Under ₹200", min: 0, max: 199.99 },
  { id: "200-500", label: "₹200–₹500", min: 200, max: 500 },
  { id: "over-500", label: "Over ₹500", min: 500.01, max: Infinity },
] as const;

export type PriceRangeId = (typeof PRICE_RANGES)[number]["id"];

export interface PlanFilters {
  price: PriceRangeId | null;
  /** Matches `plan.data` exactly, e.g. "2GB/day". */
  data: string | null;
}

export const NO_PLAN_FILTERS: PlanFilters = { price: null, data: null };

/** Shown as the first tab; the other tabs are the categories present in the loaded plans. */
export const ALL_PLANS_TAB = "All";

export function getPlanTabs(plans: MobileRechargePlan[]): string[] {
  const categories = plans.map((plan) => plan.badge).filter((badge): badge is string => !!badge);
  return [ALL_PLANS_TAB, ...new Set(categories)];
}

export function getDataOptions(plans: MobileRechargePlan[]): string[] {
  return [...new Set(plans.map((plan) => plan.data).filter(Boolean))];
}

export function countActiveFilters(filters: PlanFilters): number {
  return Object.values(filters).filter(Boolean).length;
}

export function filterPlans(
  plans: MobileRechargePlan[],
  { tab, search, filters }: { tab: string; search: string; filters: PlanFilters },
): MobileRechargePlan[] {
  const query = search.trim().toLowerCase();
  const range = PRICE_RANGES.find((r) => r.id === filters.price);

  return plans.filter((plan) => {
    if (tab !== ALL_PLANS_TAB && plan.badge !== tab) return false;
    if (range && (plan.amount < range.min || plan.amount > range.max)) return false;
    if (filters.data && plan.data !== filters.data) return false;
    if (!query) return true;
    return [String(plan.amount), plan.data, plan.validity].some((text) =>
      text?.toLowerCase().includes(query),
    );
  });
}
