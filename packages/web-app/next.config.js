/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@trudat/shared'],
  // Reduce server bundle memory by externalizing the huge compiled translations
  webpack: (config, { isServer }) => {
    const externals = config.externals || [];
    externals.push(({ context, request }, callback) => {
      if (request && request.includes('scripts/compiled/src/lib/i18n/translations.js')) {
        return callback(null, 'commonjs ' + request);
      }
      callback();
    });
    config.externals = externals;
    return config;
  },
  // Prevent file tracing from pulling the entire compiled translations into lambdas
  outputFileTracingExcludes: {
    '*': ['**/scripts/compiled/src/lib/i18n/**'],
  },
}

module.exports = nextConfig