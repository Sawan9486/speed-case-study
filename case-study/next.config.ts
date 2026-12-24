import type { NextConfig } from 'next';

// Static export: the report is plain files.
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  poweredByHeader: false,
};

export default nextConfig;
