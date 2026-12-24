import type { NextConfig } from 'next';

// Static export: both store branches are plain files served by Vercel or `serve`.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
