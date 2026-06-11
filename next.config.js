/** @type {import('next').NextConfig} */
const adminPath = process.env.ADMIN_SECRET_PATH || 'slb-manage';

const nextConfig = {
  eslint:      { ignoreDuringBuilds: true },
  typescript:  { ignoreBuildErrors: true },

  compress: true,

  // Map the secret admin path → /admin internals (URL in browser stays secret)
  async rewrites() {
    return [
      { source: `/${adminPath}`,          destination: '/admin' },
      { source: `/${adminPath}/:path*`,   destination: '/admin/:path*' },
    ];
  },

  // HTTP Cache-Control headers for CDN/browser caching
  async headers() {
    return [
      // Public listing API — cache 60s at CDN, serve stale for 5 min while revalidating
      {
        source: '/api/listings',
        headers: [{ key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=300' }],
      },
      {
        source: '/api/listings/:id',
        headers: [{ key: 'Cache-Control', value: 'public, s-maxage=60, stale-while-revalidate=300' }],
      },
      {
        source: '/api/search',
        headers: [{ key: 'Cache-Control', value: 'public, s-maxage=30, stale-while-revalidate=120' }],
      },
      {
        source: '/api/packages',
        headers: [{ key: 'Cache-Control', value: 'public, s-maxage=3600, stale-while-revalidate=86400' }],
      },
      // Private API routes — never cache
      {
        source: '/api/auth/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/api/users/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      {
        source: '/api/conversations/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
      // Static assets — cache 1 year (Next.js hashes filenames)
      {
        source: '/_next/static/:path*',
        headers: [{ key: 'Cache-Control', value: 'public, max-age=31536000, immutable' }],
      },
      // Public uploaded images via S3 redirect
      {
        source: '/api/upload/:path*',
        headers: [{ key: 'Cache-Control', value: 'no-store' }],
      },
    ]
  },
}

module.exports = nextConfig
