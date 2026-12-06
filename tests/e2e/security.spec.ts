import { expect, test } from '@playwright/test'
import { en } from '../../src/i18n/en'

test.use({ locale: 'pt-BR', reducedMotion: 'no-preference' })

const securityHeaders = {
  'strict-transport-security': 'max-age=63072000; includeSubDomains; preload',
  'x-content-type-options': 'nosniff',
  'referrer-policy': 'strict-origin-when-cross-origin',
  'permissions-policy':
    'camera=(), microphone=(), geolocation=(), payment=(), usb=()',
  'cross-origin-opener-policy': 'same-origin',
}

test('production documents use a fresh nonce and the required security headers', async ({
  request,
}) => {
  const nonces = new Set<string>()
  for (const path of ['/', '/', '/en']) {
    const response = await request.get(path, {
      headers: { 'Accept-Language': 'pt-BR', 'x-nonce': 'untrusted-input' },
    })
    expect(response.ok()).toBe(true)
    const headers = response.headers()
    for (const [name, value] of Object.entries(securityHeaders)) {
      expect(headers[name], name).toBe(value)
    }

    const csp = new Map(
      headers['content-security-policy'].split('; ').map((directive) => {
        const [name, ...values] = directive.split(' ')
        return [name, values.join(' ')]
      }),
    )
    expect(csp.get('default-src')).toBe("'self'")
    expect(csp.get('img-src')).toBe(
      "'self' data: https://avatars.githubusercontent.com",
    )
    expect(csp.get('connect-src')).toBe("'self'")
    expect(csp.get('base-uri')).toBe("'self'")
    expect(csp.get('form-action')).toBe("'self'")
    for (const directive of [
      'frame-src',
      'object-src',
      'frame-ancestors',
      'script-src-attr',
    ]) {
      expect(csp.get(directive), directive).toBe("'none'")
    }
    const scripts = csp.get('script-src') ?? ''
    const nonce = scripts.match(/'nonce-([a-zA-Z0-9+/=]+)'/)?.[1]
    expect(nonce).toBeDefined()
    expect(nonces.has(nonce!)).toBe(false)
    nonces.add(nonce!)
    expect(scripts).toBe(`'self' 'nonce-${nonce}' 'strict-dynamic'`)
    expect(headers['cache-control']).toContain('no-store')
    expect(headers['x-nonce']).toBeUndefined()

    const html = await response.text()
    const tags = html.match(/<script\b[^>]*>/g) ?? []
    expect(tags.length).toBeGreaterThan(1)
    for (const tag of tags) expect(tag).toContain(`nonce="${nonce}"`)
    expect(html).not.toContain('untrusted-input')
    expect(html).not.toContain('GITHUB_TOKEN')
  }
})

test('CSP allows hydration, language switching, the hero image and the carousel', async ({
  page,
}) => {
  const violations: string[] = []
  await page.exposeFunction('recordPolicyViolation', (message: string) => {
    violations.push(message)
  })
  await page.addInitScript(() => {
    const receiver = window as Window & {
      recordPolicyViolation?: (message: string) => Promise<void>
    }
    document.addEventListener('securitypolicyviolation', (event) => {
      void receiver.recordPolicyViolation?.(
        `${event.effectiveDirective}: ${event.blockedURI}`,
      )
    })
  })
  page.on('console', (message) => {
    if (
      message.type() === 'error' &&
      /content security policy|violates.*csp/i.test(message.text())
    ) {
      violations.push(message.text())
    }
  })

  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  const portrait = page.locator('img.hero-portrait')
  await expect
    .poll(() =>
      portrait.evaluate((image: HTMLImageElement) => image.naturalWidth),
    )
    .toBeGreaterThan(0)

  await page.getByRole('switch').click()
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle(en.metadata.title)
  await page.locator('#projects-heading').scrollIntoViewIfNeeded()
  await expect
    .poll(() =>
      page.locator('.background-scroll-text').evaluate((element) => {
        const transform = getComputedStyle(element).transform
        return transform === 'none' ? 0 : new DOMMatrixReadOnly(transform).m41
      }),
    )
    .toBeLessThan(0)
  const carousel = page.getByRole('region', { name: en.projects.carouselLabel })
  await expect(
    carousel.getByRole('heading', { name: 'myMovies-mobile' }),
  ).toBeVisible()
  await carousel.getByRole('button', { name: en.projects.next }).click()
  await expect(
    carousel.getByRole('button', { name: en.projects.previous }),
  ).toHaveAttribute('aria-disabled', 'false')

  expect(violations).toEqual([])
})
