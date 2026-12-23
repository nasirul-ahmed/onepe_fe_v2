import SearchClient from "./SearchClient";

/** Shown before the user types. Slugs come from `config.appServices`. */
const SUGGESTED_SERVICE_SLUGS = ["recharge", "electricity", "dth", "gas", "fastag", "water"];

export default function SearchPage() {
  return <SearchClient suggestedSlugs={SUGGESTED_SERVICE_SLUGS} />;
}
