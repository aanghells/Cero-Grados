/** @type {import('next').NextConfig} */
const nextConfig = {
  transpilePackages: ['three'],
  // Amplify injects AMPLIFY_BACKEND_URL / AMPLIFY_BACKEND_PUBLISHABLE_KEY at build time.
  // Browser bundles cannot read non-public vars at runtime, so inline them under the
  // NEXT_PUBLIC_ names the client uses (explicit NEXT_PUBLIC_* values win).
  env: {
    NEXT_PUBLIC_AMPLIFY_BACKEND_URL:
      process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_URL ||
      process.env.AMPLIFY_BACKEND_URL ||
      'https://cerogrados.backend.amplify.app',
    NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
      process.env.AMPLIFY_BACKEND_PUBLISHABLE_KEY ||
      '',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
    ],
  },
  webpack: (config, { dev }) => {
    // In-memory Webpack cache ONLY in local dev (avoids Windows .pack.gz file locks).
    if (dev) {
      config.cache = {
        type: 'memory',
      };
    }
    return config;
  },
};

export default nextConfig;
