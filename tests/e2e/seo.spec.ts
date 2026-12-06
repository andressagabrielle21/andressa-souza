import { expect, test } from '@playwright/test'
import { alternateLanguages } from '../../src/lib/site'
import { en } from '../../src/i18n/en'

test('publishes localized metadata and crawlable SEO endpoints', async ({
  request,
}) => {
  const page = await request.get('/en')
  const html = await page.text()
  expect(html).toContain(`<title>${en.metadata.title}</title>`)
  expect(html).toContain(
    `name="description" content="${en.metadata.description}"`,
  )
  expect(html).toContain(`rel="canonical" href="${alternateLanguages.en}"`)
  expect(html).toContain(
    `property="og:image:alt" content="${en.metadata.imageAlt}"`,
  )
  expect(html).toContain('name="twitter:card" content="summary_large_image"')
  for (const [language, url] of Object.entries(alternateLanguages)) {
    expect(html).toContain(
      `hrefLang="${language}" href="${url.replace(/\/$/, '')}"`,
    )
  }
  const jsonLd = html.match(
    /<script\b[^>]*\btype="application\/ld\+json"[^>]*>([^<]+)<\/script>/,
  )
  expect(jsonLd?.[1]).toBeDefined()
  expect(JSON.parse(jsonLd![1])).toMatchObject({
    '@type': 'Person',
    jobTitle: en.person.jobTitle,
  })

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBeTruthy()
  expect(await sitemap.text()).toContain(`<loc>${alternateLanguages.en}</loc>`)
  expect(await sitemap.text()).toContain(
    `<loc>${alternateLanguages['pt-BR']}</loc>`,
  )

  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBeTruthy()
  expect(await robots.text()).toContain(
    `Sitemap: ${alternateLanguages['pt-BR']}sitemap.xml`,
  )

  for (const locale of ['pt', 'en']) {
    const image = await request.get(`/${locale}/opengraph-image`)
    expect(image.ok()).toBeTruthy()
    expect(image.headers()['content-type']).toBe('image/png')
  }
})
