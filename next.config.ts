import type { NextConfig } from 'next'
import bundleAnalyzer from '@next/bundle-analyzer'

const projectsTest =
  process.env.NODE_ENV === 'development' &&
  process.env.PLAYWRIGHT_PROJECTS === '1'

const nextConfig: NextConfig = {
  poweredByHeader: false,
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=63072000; includeSubDomains; preload',
          },
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Permissions-Policy',
            value:
              'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin' },
        ],
      },
    ]
  },
  ...(projectsTest && {
    distDir: '.next/project-tests',
    experimental: { testProxy: true, serverComponentsHmrCache: false },
    devIndicators: false,
  }),
  async redirects() {
    return ['about', 'projects', 'contact'].map((section) => ({
      source: `/${section}`,
      destination: `/#${section}`,
      statusCode: 301,
    }))
  },
  async rewrites() {
    return [{ source: '/', destination: '/pt' }]
  },
}

export default bundleAnalyzer({
  enabled:
    process.env.ANALYZE === 'true' ||
    process.env.npm_lifecycle_event === 'analyze',
  openAnalyzer: false,
})(nextConfig)
