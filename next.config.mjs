/** @type {import('next').NextConfig} */
const nextConfig = {
  eslint: { ignoreDuringBuilds: true },
  // Old pages from before the 6-page structure (Dec 2026) keep working for anyone with an old link.
  async redirects() {
    return [
      { source: '/surf-lessons', destination: '/surf', permanent: true },
      { source: '/about', destination: '/our-story', permanent: true },
      { source: '/packages', destination: '/stay#packages', permanent: true },
      { source: '/gallery', destination: '/experiences#photos', permanent: true },
    ];
  },
  async headers() {
    return [
      { source: '/video/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }] },
      { source: '/img/:path*', headers: [{ key: 'Cache-Control', value: 'public, max-age=86400, must-revalidate' }] },
    ];
  },
};
export default nextConfig;
