import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  // Folder induk punya lockfile lain; kunci akar proyek ke folder ini.
  turbopack: { root: __dirname }
};

export default nextConfig;
