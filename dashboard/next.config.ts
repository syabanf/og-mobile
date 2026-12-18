import type { NextConfig } from 'next';
import { BASE } from './src/lib/base';

const nextConfig: NextConfig = {
  basePath: BASE,
  redirects: async () => [{ source: '/', destination: BASE, basePath: false, permanent: false }],
  // Folder induk punya lockfile lain; kunci akar proyek ke folder ini.
  turbopack: { root: __dirname }
};

export default nextConfig;
