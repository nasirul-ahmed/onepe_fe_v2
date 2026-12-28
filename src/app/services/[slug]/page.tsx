import { OPEN_SERVICE, SERVICE_PAGES } from "@/lib/appServices";
import ServiceView from "../ServiceView";

/** A static export needs every address in advance. "open" serves the services added in the CMS after this release. */
export function generateStaticParams() {
  return [...SERVICE_PAGES, OPEN_SERVICE].map((slug) => ({ slug }));
}

export default function ServicePage() {
  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <ServiceView />
    </div>
  );
}
