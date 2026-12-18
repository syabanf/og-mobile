import type { NextConfig } from "next";

const DASHBOARD_URL = process.env.DASHBOARD_URL ?? "http://localhost:3124";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // The dashboard is its own app with basePath /dashboard, served here under the same domain. Read at build time.
  rewrites: async () => ["/dashboard", "/dashboard/:path*"].map((source) => ({ source, destination: `${DASHBOARD_URL}${source}` })),
};

export default nextConfig;
