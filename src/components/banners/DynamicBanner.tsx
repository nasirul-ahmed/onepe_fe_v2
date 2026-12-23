import { Suspense } from "react";
import { COMPONENT_REGISTRY } from "./registry";
import { BaseBanner } from "./types";
import OnepeLiquidLoader from "../OnePeLoader";

export default function DynamicBanner({ banner }: { banner: BaseBanner }) {
  const key: string = `${banner.component}_v${banner.version}`;
  const entry = COMPONENT_REGISTRY[key as keyof typeof COMPONENT_REGISTRY];

  if (!entry) {
    console.error("Unknown component:", banner.component);
    return null;
  }

  const { component: Component, schema } = entry;

  const parsed = schema.safeParse(banner.data.props);

  if (!parsed.success) {
    console.error("Invalid props for", banner.component, parsed.error);
    return null;
  }
  // The button's target can come with the props or as the banner's first event (see CreateBannerDto).
  const props = {
    ...parsed.data,
    action: parsed.data.action ?? banner.data.events?.[0]?.action,
  };
  return (
    <div className="">
      <Suspense fallback={<OnepeLiquidLoader />}>
        <Component {...props} />
      </Suspense>
    </div>
  );
}
