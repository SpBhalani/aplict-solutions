/** @type {import('next').NextConfig} */
const nextConfig = {
  productionBrowserSourceMaps: false, // Disable for better performance
  distDir: process.env.DIST_DIR || '.next',
  compress: true, // Enable gzip compression
  poweredByHeader: false, // Remove X-Powered-By header for security
  reactStrictMode: true, // Enable React strict mode
  typescript: {
    ignoreBuildErrors: false, // Enable type checking for better code quality
  },
  eslint: {
    ignoreDuringBuilds: false, // Enable linting for better code quality
  },
  async headers() {
    const isDev = process.env.NODE_ENV !== 'production';
    const ga = 'https://*.googletagmanager.com https://*.google-analytics.com https://*.analytics.google.com';
    const csp = [
      "default-src 'self'",
      `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ''} https://*.googletagmanager.com`,
      "style-src 'self' 'unsafe-inline'",
      `img-src 'self' data: blob: ${ga}`,
      "font-src 'self' data:",
      "media-src 'self'",
      `connect-src 'self' ${ga}${isDev ? ' ws: wss:' : ''}`,
      "frame-src 'none'",
      "object-src 'none'",
      "base-uri 'self'",
      "form-action 'self'",
      "frame-ancestors 'self'",
    ].join('; ');
    const secure = [
      { key: 'X-Content-Type-Options', value: 'nosniff' },
      { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
      { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
      { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=(), usb=()' },
      { key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' },
    ];
    return [
      // OmniVoice landing page, its assets and API: strict headers. GA4 is the only third party.
      { source: '/omnivoice', headers: [...secure, { key: 'Content-Security-Policy', value: csp }] },
      { source: '/omnivoice/:path*', headers: secure },
      { source: '/api/omnivoice/:path*', headers: [...secure, { key: 'Cache-Control', value: 'no-store' }] },
      // flag font: fetched only by browsers without native flag emoji
      { source: '/omnivoice/fonts/:file*', headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }] },
      // demo recordings and logs: long cache (rename a file if its content changes)
      {
        source: '/omnivoice/:dir(recordings|logs)/:file*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=2592000, stale-while-revalidate=86400' }],
      },
    ];
  },
  // the beta email attaches the deck from public/, so ship it with the API function
  outputFileTracingIncludes: {
    '/api/omnivoice/apply': ['./public/omnivoice/deck/**'],
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pexels.com',
      },
      {
        protocol: 'https',
        hostname: 'images.pixabay.com',
      },
      {
        protocol: 'https',
        hostname: 'cdn.jsdelivr.net',
      },
    ],
  },
  webpack(config) {
    config.module.rules.push({
      test: /\.(jsx|tsx)$/,
      exclude: [/node_modules/],
      use: [{
        loader: '@dhiwise/component-tagger/nextLoader',
      }],
    });
    return config;
  },
};

export default nextConfig;
