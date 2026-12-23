import type { NextConfig } from 'next';

const config: NextConfig = {
  transpilePackages: ['@frontpage/ui'],
  poweredByHeader: false,
  reactStrictMode: true,
  reactCompiler: true,
};

export default config;
