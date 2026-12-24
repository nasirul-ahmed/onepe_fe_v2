import Card from "@mui/material/Card";
import { groupByCategory } from "@/lib/appServices";
import type { AppService } from "@/lib/interfaces/services";
import SectionHeader from "./SectionHeader";
import ServicesGrid from "./ServicesGrid";

/** The server sends these as ids. One the app doesn't know yet is shown as it comes. */
const CATEGORY_LABELS: Record<string, string> = {
  recharge: "Recharges",
  bill: "Bills",
  finance: "Finance",
  insurance: "Insurance",
  education: "Education",
};

interface ServiceCategoriesProps {
  services: AppService[];
  onOpen?: () => void;
}

/** All services, grouped by category (Services page and the "All services" dialog). */
export default function ServiceCategories({ services, onOpen }: ServiceCategoriesProps) {
  return (
    <div className="flex flex-col gap-6">
      {groupByCategory(services).map(({ category, items }) => (
        <section key={category} className="flex flex-col gap-2">
          <SectionHeader title={CATEGORY_LABELS[category] ?? category} />
          <Card className="p-2">
            <ServicesGrid services={items} onOpen={onOpen} />
          </Card>
        </section>
      ))}
    </div>
  );
}
