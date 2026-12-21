import type { NextConfig } from 'next';

const securityHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
  { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
];

// Optional CloudFront / custom domain in front of the S3 bucket (see src/lib/s3.ts).
const s3PublicHost = (() => {
  try {
    return new URL(process.env.S3_PUBLIC_URL || process.env.AWS_S3_PUBLIC_URL || '').hostname;
  } catch {
    return '';
  }
})();

const nextConfig: NextConfig = {
  poweredByHeader: false,
  compress: true,
  images: {
    loader: 'custom',
    loaderFile: './src/lib/image-loader.ts',
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      // Product, post and banner images uploaded from the dashboard to Supabase Storage
      // (<ref>.supabase.co or <ref>.storage.supabase.co).
      { protocol: 'https', hostname: '**.supabase.co', pathname: '/storage/v1/object/public/**' },
      // Product, post and banner images uploaded from the dashboard to Amazon S3.
      { protocol: 'https', hostname: '*.amazonaws.com' },
      ...(s3PublicHost ? [{ protocol: 'https' as const, hostname: s3PublicHost }] : []),
      // Free-licence placeholder photos (see src/lib/stock-photos.ts). Safe to remove once your own photos are uploaded.
      { protocol: 'https', hostname: 'images.unsplash.com', pathname: '/photo-**' },
    ],
  },
  experimental: {
    serverActions: { bodySizeLimit: '6mb' },
  },
  async headers() {
    // Private areas are never indexed, even if someone links to them (robots.txt alone cannot promise that).
    const noindex = [{ key: 'X-Robots-Tag', value: 'noindex, nofollow, noarchive' }];
    return [
      { source: '/:path*', headers: securityHeaders },
      { source: '/admin/:path*', headers: noindex },
      { source: '/admin', headers: noindex },
      { source: '/api/:path*', headers: noindex },
      { source: '/auth/:path*', headers: noindex },
    ];
  },
};

export default nextConfig;
