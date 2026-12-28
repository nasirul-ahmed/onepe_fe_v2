/** One service from GET /app-services. Staff decide in the CMS what is listed, in which order and with which words. */
export interface AppService {
  id: string;
  name: string;
  slug: string;
  category: string;
  /** Name of an icon in `components/ServiceIcon.tsx`. */
  icon?: string | null;
  /** The built-in screen that runs it, see `app/services/factory.tsx`. A later release may add ones this app lacks. */
  screen: string;
  /** Which companies the bill payment screen lists. */
  billerCategory?: string | null;
  isPopular: boolean;
  displayOrder: number;
  /** Shown on the tile, for example "No fee". */
  discountLabel?: string | null;
  keywords?: string[] | null;
}
