import { APP_SERVICES } from "@/lib/appServices";
import { getServiceModule } from "../factory";

/** The static export builds one page per service listed in config.json. */
export function generateStaticParams() {
  return APP_SERVICES.map(({ slug }) => ({ slug }));
}

export default async function ServicePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const ServiceModule = getServiceModule(slug);

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <ServiceModule slug={slug} />
    </div>
  );
}
