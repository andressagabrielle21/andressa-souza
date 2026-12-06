import { expect, test } from '@playwright/test'
import { en } from '../../src/i18n/en'
import { pt } from '../../src/i18n/pt'

test.use({ locale: 'en-US' })

test('switches the content and metadata, keeps the section and remembers the choice', async ({
  page,
  context,
}, info) => {
  await page.goto('/#projects')
  await expect(page).toHaveURL(/\/en#projects$/)

  const selector = page.getByRole('switch', { name: en.languageSwitch.label })
  await expect(selector).toBeChecked()
  const thumb = selector.locator('.language-switch-thumb')
  await expect(thumb).toHaveCSS('transform', 'none')
  if (info.project.name === 'Desktop Chrome') {
    await selector.hover()
    await expect(selector).toHaveCSS('transform', 'none')
  }
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page).toHaveTitle(en.metadata.title)
  for (const heading of [
    en.person.name,
    en.sections.about,
    en.sections.projects,
    en.contact.heading,
  ]) {
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toBeVisible()
  }
  await expect(page.locator('#projects')).toBeInViewport()
  const initialDocument = await page.evaluate(() => performance.timeOrigin)

  const savePreference = page.waitForResponse(
    (response) => response.request().method() === 'POST',
  )
  await selector.click()
  await expect(page).toHaveURL(/\/#projects$/)
  await expect(selector).not.toBeChecked()
  await expect(thumb).toHaveCSS('transform', /^matrix\(1, 0, 0, 1, [1-9]/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page).toHaveTitle(pt.metadata.title)
  for (const heading of [
    pt.person.name,
    pt.sections.about,
    pt.sections.projects,
    pt.contact.heading,
  ]) {
    await expect(
      page.getByRole('heading', { name: heading, exact: true }),
    ).toBeVisible()
  }
  await expect(page.locator('#projects')).toBeInViewport()
  expect(await page.evaluate(() => performance.timeOrigin)).toBe(
    initialDocument,
  )

  const cookie = (await context.cookies()).find(({ name }) => name === 'lang')
  expect(cookie).toMatchObject({ value: 'pt', path: '/', httpOnly: true })
  expect(await (await savePreference).headerValue('set-cookie')).toMatch(
    /lang=pt;.*Max-Age=31536000;.*SameSite=lax/i,
  )

  await page.reload()
  await expect(page).toHaveURL(/\/#projects$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page.locator('#projects')).toBeInViewport()

  await selector.click()
  await expect(page).toHaveURL(/\/en#projects$/)
  await expect(selector).toBeChecked()
  await expect(thumb).toHaveCSS('transform', 'none')
  await expect(page).toHaveTitle(en.metadata.title)
  await expect(page.locator('#projects')).toBeInViewport()

  await page.goto('/')
  await expect(page).toHaveURL(/\/en$/)
})

test('only detects the browser language when the locale cookie is absent', async ({
  request,
}) => {
  const first = await request.get('/', {
    headers: { 'Accept-Language': 'pt-BR,en;q=0.9' },
  })
  expect(first.status()).toBe(200)
  expect(first.headers()['set-cookie']).toMatch(
    /lang=pt;.*Max-Age=31536000;.*SameSite=lax/i,
  )

  const second = await request.get('/', {
    headers: { 'Accept-Language': 'en-US' },
    maxRedirects: 0,
  })
  expect(second.status()).toBe(200)
  expect(await second.text()).toMatch(/<html\s[^>]*\blang="pt-BR"/)
})
