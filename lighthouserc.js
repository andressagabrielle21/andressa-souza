const profile = process.env.LHCI_PROFILE || 'mobile'

if (!['mobile', 'desktop'].includes(profile)) {
  throw new Error(`Unknown Lighthouse profile: ${profile}`)
}

const scoreAtLeast = (minScore) => [
  'error',
  { minScore, aggregationMethod: 'median' },
]
const limit = (maxNumericValue) => [
  'error',
  { maxNumericValue, aggregationMethod: 'median' },
]

module.exports = {
  ci: {
    collect: {
      startServerCommand:
        'node node_modules/next/dist/bin/next start --hostname 127.0.0.1 --port 4173',
      startServerReadyPattern: 'Ready in',
      url: ['http://127.0.0.1:4173/', 'http://127.0.0.1:4173/en'],
      numberOfRuns: 3,
      settings: {
        ...(profile === 'desktop' ? { preset: 'desktop' } : {}),
        ...(process.env.LHCI_CHROME_FLAGS
          ? { chromeFlags: process.env.LHCI_CHROME_FLAGS }
          : {}),
        extraHeaders: { 'Accept-Language': 'pt-BR' },
      },
    },
    assert: {
      assertions: {
        'categories:performance': scoreAtLeast(0.95),
        'categories:accessibility': scoreAtLeast(1),
        'categories:best-practices': scoreAtLeast(1),
        'categories:seo': scoreAtLeast(1),
        'largest-contentful-paint': limit(2000),
        'cumulative-layout-shift': limit(0.05),
        'total-blocking-time': limit(200),
      },
    },
    upload: {
      target: 'filesystem',
      outputDir: `.lighthouse-results/${profile}`,
    },
  },
}
