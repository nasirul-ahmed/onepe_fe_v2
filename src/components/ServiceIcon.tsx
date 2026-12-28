import {
  Banknote,
  Building2,
  Bus,
  Car,
  CreditCard,
  Droplets,
  Flame,
  Gift,
  GraduationCap,
  HandCoins,
  HeartPulse,
  House,
  Landmark,
  LayoutGrid,
  Lightbulb,
  type LucideIcon,
  Phone,
  Plane,
  Receipt,
  Router,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Ticket,
  TrainFront,
  Tv,
} from "lucide-react";

/** The names staff can choose in the CMS. Keep in step with SERVICE_ICONS in `onepe_admin/src/lib/services.ts`. */
const ICONS: Record<string, LucideIcon> = {
  smartphone: Smartphone,
  tv: Tv,
  lightbulb: Lightbulb,
  droplets: Droplets,
  flame: Flame,
  car: Car,
  "credit-card": CreditCard,
  shield: ShieldCheck,
  "graduation-cap": GraduationCap,
  house: House,
  "hand-coins": HandCoins,
  router: Router,
  phone: Phone,
  receipt: Receipt,
  banknote: Banknote,
  landmark: Landmark,
  building: Building2,
  "heart-pulse": HeartPulse,
  bus: Bus,
  train: TrainFront,
  plane: Plane,
  ticket: Ticket,
  "shopping-bag": ShoppingBag,
  gift: Gift,
};

interface ServiceIconProps {
  name?: string | null;
  size?: number;
}

/** An icon this release doesn't have yet gets a generic one. */
export default function ServiceIcon({ name, size = 24 }: ServiceIconProps) {
  const Icon = ICONS[name ?? ""] ?? LayoutGrid;
  return <Icon size={size} strokeWidth={1.75} aria-hidden="true" />;
}
