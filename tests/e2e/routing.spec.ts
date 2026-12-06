import { expect, test } from '@playwright/test'

for (const [path, language] of [
  ['/', 'pt-BR'],
  ['/en', 'en'],
]) {
  test(`${path} serves the App Router layout`, async ({ request }) => {
    const response = await request.get(path)

    expect(response.status()).toBe(200)
    expect(await response.text()).toMatch(
      new RegExp(`<html\\s[^>]*\\blang="${language}"(?:\\s|>)`),
    )
  })
}

for (const section of ['about', 'projects', 'contact']) {
  test(`/${section} redirects to its anchor`, async ({ request }) => {
    const response = await request.get(`/${section}`, { maxRedirects: 0 })

    expect(response.status()).toBe(301)
    expect(response.headers().location).toBe(`/#${section}`)
  })
}
