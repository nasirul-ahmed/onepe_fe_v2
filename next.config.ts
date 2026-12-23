import type { NextConfig } from "next";

// Pages named `page.dev.tsx` are developer tools, such as /design-system. They stay out of the released app.
const includeDevPages =
  process.env.NODE_ENV === "development" || process.env.INCLUDE_DEV_PAGES === "true";

const nextConfig: NextConfig = {
  /*
  /* For now we go with SSR/Dynamic mode, in future we will move to static export (SSG) for better performance
  */
  
  output: "export",
  images: { unoptimized: true },
  pageExtensions: includeDevPages ? ["dev.tsx", "tsx", "ts"] : ["tsx", "ts"],
};

export default nextConfig;

