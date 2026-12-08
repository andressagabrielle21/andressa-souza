import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'
import { en } from '../../src/i18n/en'
import { pt } from '../../src/i18n/pt'

test.use({ reducedMotion: 'reduce', locale: 'pt-BR' })

const viewports = [
  [360, 640],
  [390, 844],
  [768, 1024],
  [1280, 800],
  [1920, 1080],
] as const

test('the header retracts on downward scroll and returns on upward scroll', async ({
  page,
}) => {
  await page.goto('/', { waitUntil: 'networkidle' })
  const header = page.locator('.site-header')
  await expect(header).toBeInViewport({ ratio: 1 })
  await page.evaluate(() => window.scrollTo({ top: 400, behavior: 'instant' }))
  await expect(header).not.toBeInViewport()
  await page.evaluate(() => window.scrollBy({ top: -48, behavior: 'instant' }))
  await expect(header).toBeInViewport({ ratio: 1 })
})

for (const [width, height] of viewports) {
  test(`layout fits ${width} × ${height}`, async ({ page }, info) => {
    test.skip(info.project.name !== 'Desktop Chrome')
    await page.setViewportSize({ width, height })
    await page.goto('/')
    const dimensions = await page.evaluate(() => ({
      content: document.documentElement.scrollWidth,
      viewport: document.documentElement.clientWidth,
      heights: Array.from(
        document.querySelectorAll('main section'),
        (section) => section.getBoundingClientRect().height,
      ),
    }))
    expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport)
    const emblem = page.locator('.hero-emblem')
    const logo = page.locator('.hero-mark')
    for (const [image, filename] of [
      [emblem, 'hero-emblem'],
      [logo, 'hero-logo'],
    ] as const) {
      await expect(image).toHaveAttribute('src', new RegExp(filename))
      await expect
        .poll(() =>
          image.evaluate((element: HTMLImageElement) => element.naturalWidth),
        )
        .toBeGreaterThan(0)
    }
    const icon = (await emblem.boundingBox())!
    const title = (await page.locator('#home-heading').boundingBox())!
    expect(icon.x + icon.width).toBeLessThan(title.x)
    if (width < 768) {
      const header = (await page.locator('.site-header').boundingBox())!
      expect(title.y - header.y - header.height).toBeLessThan(40)
      expect(icon.y).toBeLessThan(title.y + title.height)
      await expect(page.locator('#contact .contact-illustration')).toBeHidden()
      const credit = (await page.locator('.contact-credit').boundingBox())!
      expect(credit.x + credit.width / 2).toBeCloseTo(width / 2, 0)
      await expect(page.locator('header a:visible')).toHaveCount(0)
      await expect(page.locator('header button:visible')).toHaveCount(1)
      await expect(page.locator('header').getByRole('switch')).toBeVisible()
    }
    expect(dimensions.heights).toHaveLength(4)
    for (const [index, actual] of dimensions.heights.entries()) {
      if (width >= 768) expect(actual).toBeCloseTo(height, 1)
      else if (index === 3) expect(actual).toBeLessThan(height)
      else expect(actual).toBeGreaterThanOrEqual(height)
    }
    if (width >= 768) {
      const contact = (await page.locator('#contact').boundingBox())!
      const illustration = (await page
        .locator('#contact .contact-illustration')
        .boundingBox())!
      expect(illustration.y).toBeGreaterThan(contact.y)
      expect(illustration.y + illustration.height).toBeCloseTo(
        contact.y + contact.height,
        1,
      )
    }
    const controls = page.locator('header :is(button, a):visible')
    for (const control of await controls.all()) {
      const bounds = await control.boundingBox()
      expect(bounds?.width).toBeGreaterThanOrEqual(44)
      expect(bounds?.height).toBeGreaterThanOrEqual(44)
    }
  })
}

for (const [path, dictionary] of [
  ['/', pt],
  ['/en', en],
] as const) {
  for (const [width, height] of viewports) {
    test(`axe ${path} at ${width} × ${height}`, async ({ page }, info) => {
      test.skip(info.project.name !== 'Desktop Chrome')
      await page.setViewportSize({ width, height })
      await page.goto(`${path}#projects`)
      const carousel = page.getByRole('region', {
        name: dictionary.projects.carouselLabel,
      })
      await page.locator('#projects-heading').scrollIntoViewIfNeeded()
      await expect(carousel.getByRole('heading').first()).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    })
  }

  test(`localized About and accessibility at ${path}`, async ({
    page,
  }, info) => {
    await page.goto(path)
    const about = page.locator('#about')
    await expect(about).toContainText(dictionary.about.description)
    await expect(about.getByRole('link')).toHaveCount(0)

    const skip = page.getByRole('link', { name: dictionary.navigation.skip })
    if (info.project.name === 'Mobile Safari') {
      await skip.focus()
    } else {
      await page.keyboard.press('Tab')
    }
    await expect(skip).toBeFocused()
    await page.keyboard.press('Enter')
    await expect(page.locator('main')).toBeFocused()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

    if (info.project.name === 'Desktop Chrome') {
      const projects = page.getByRole('link', {
        name: dictionary.sections.projects,
        exact: true,
      })
      await projects.click()
      await expect(projects).toHaveAttribute('aria-current', 'location')
      await expect(page.locator('#projects')).toBeInViewport()
      return
    }

    await expect(page.locator('header').getByRole('switch')).toBeVisible()
    await expect(page.locator('header').getByRole('navigation')).toHaveCount(0)
  })
}
