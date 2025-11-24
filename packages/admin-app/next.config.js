/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@trudat/shared'],
  serverExternalPackages: ['@prisma/client', 'prisma'],
  webpack: (config, { isServer }) => {
    if (isServer) {
      config.externals.push('@prisma/client');
    }
    // Disable WASM engine
    config.resolve.alias = {
      ...config.resolve.alias,
      '@prisma/client/wasm': false,
    };
    return config;
  },
}

module.exports = nextConfig 