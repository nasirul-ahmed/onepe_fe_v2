import {
  Car,
  CreditCard,
  Droplets,
  Flame,
  GraduationCap,
  HandCoins,
  House,
  LayoutGrid,
  Lightbulb,
  type LucideIcon,
  ShieldCheck,
  Smartphone,
  Tv,
} from "lucide-react";

const ICONS_BY_SLUG: Record<string, LucideIcon> = {
  recharge: Smartphone,
  dth: Tv,
  electricity: Lightbulb,
  water: Droplets,
  gas: Flame,
  rent: House,
  fastag: Car,
  insurance: ShieldCheck,
  "credit-card": CreditCard,
  "loan-emi": HandCoins,
  "education-fees": GraduationCap,
};

interface ServiceIconProps {
  slug: string;
  size?: number;
}

/** A service the app has no icon for yet, such as one just added on the server, gets a generic one. */
export default function ServiceIcon({ slug, size = 24 }: ServiceIconProps) {
  const Icon = ICONS_BY_SLUG[slug] ?? LayoutGrid;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}
