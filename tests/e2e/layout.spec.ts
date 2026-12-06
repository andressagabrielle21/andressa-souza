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
    expect(dimensions.heights).toHaveLength(4)
    for (const actual of dimensions.heights) {
      if (width >= 768) expect(actual).toBeCloseTo(height, 1)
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
    test(`axe ${path} at ${width} × ${height} with the menu closed and open`, async ({
      page,
    }, info) => {
      test.skip(info.project.name !== 'Desktop Chrome')
      await page.setViewportSize({ width, height })
      await page.goto(`${path}#projects`)
      const carousel = page.getByRole('region', {
        name: dictionary.projects.carouselLabel,
      })
      await page.locator('#projects-heading').scrollIntoViewIfNeeded()
      await expect(carousel.getByRole('heading').first()).toBeVisible()
      expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])

      const trigger = page.locator('.mobile-menu-button')
      if (width < 768) {
        await trigger.click()
      } else {
        // Exercise the same mobile dialog above its display breakpoint.
        await trigger.evaluate((button: HTMLButtonElement) => button.click())
      }
      await expect(
        page.getByRole('dialog', { name: dictionary.navigation.label }),
      ).toBeVisible()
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

    const trigger = page.getByRole('button', {
      name: dictionary.navigation.openMenu,
    })
    await trigger.click()
    const dialog = page.getByRole('dialog', {
      name: dictionary.navigation.label,
    })
    await expect(dialog).toBeVisible()
    expect((await new AxeBuilder({ page }).analyze()).violations).toEqual([])
    await page.keyboard.press('Escape')
    await expect(dialog).not.toBeVisible()
    await expect(trigger).toBeFocused()

    await trigger.click()
    await dialog
      .getByRole('link', { name: dictionary.sections.projects })
      .click()
    await expect(dialog).not.toBeVisible()
    await expect(page).toHaveURL(/#projects$/)
    await expect(page.locator('#projects')).toBeFocused()
    await trigger.click()
    await expect(
      dialog.getByRole('link', { name: dictionary.sections.projects }),
    ).toHaveAttribute('aria-current', 'location')
  })
}
