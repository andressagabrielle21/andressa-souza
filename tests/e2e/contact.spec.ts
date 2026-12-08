import { expect, test, type Page } from '@playwright/test'
import {
  getSocialLinks,
  social,
  type SocialChannel,
} from '../../src/content/social'
import { en } from '../../src/i18n/en'
import { pt } from '../../src/i18n/pt'

test.use({ locale: 'pt-BR', reducedMotion: 'reduce' })

async function checkContact(page: Page, copy: typeof pt.contact) {
  const section = page.locator('#contact')
  const credit = section.locator('footer')
  await expect(credit).toHaveText(`${copy.credit} © 2026`)
  await expect(credit.locator('strong')).toHaveText('© 2026')
  const heading = section.getByRole('heading', { name: copy.heading })
  await expect(heading).toBeVisible()
  await expect(heading).toHaveCSS('text-align', 'center')
  const illustration = section.locator('.contact-illustration')
  if (page.viewportSize()!.width < 768) {
    await expect(illustration).toBeHidden()
    await expect(credit).toHaveCSS('text-align', 'center')
  } else {
    await illustration.scrollIntoViewIfNeeded()
    await expect
      .poll(() =>
        illustration.evaluate((image: HTMLImageElement) => image.naturalWidth),
      )
      .toBeGreaterThan(0)
  }
  const links = section.getByRole('link')
  await expect(links).toHaveCount(4)
  await expect(section.locator('svg')).toHaveCount(4)
  await expect(section.locator('form, dialog')).toHaveCount(0)

  const hrefs = getSocialLinks(copy)
  const order: SocialChannel[] = ['linkedin', 'github', 'whatsapp', 'email']

  for (const [index, channel] of order.entries()) {
    const link = links.nth(index)
    await expect(link).toHaveAccessibleName(copy.links[channel])
    await expect(link).toHaveAttribute('href', hrefs[channel])
    await expect(link.locator('svg')).toHaveAttribute('aria-hidden', 'true')
    await expect(link.locator('svg path')).toHaveAttribute('fill', 'none')
    await expect(link).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')

    const { foreground, ratio, width, height } = await link.evaluate(
      (element) => {
        const svg = element.querySelector('svg')!
        const foreground = getComputedStyle(svg).color
        function luminance(color: string) {
          const [red, green, blue] = color.match(/\d+/g)!.map((value) => {
            const channel = Number(value) / 255
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4
          })
          return red * 0.2126 + green * 0.7152 + blue * 0.0722
        }
        const ink = luminance(foreground)
        const surface = luminance(
          getComputedStyle(document.body).backgroundColor,
        )
        const ratio =
          (Math.max(ink, surface) + 0.05) / (Math.min(ink, surface) + 0.05)
        const { width, height } = element.getBoundingClientRect()
        return {
          foreground,
          ratio,
          width,
          height,
        }
      },
    )

    expect(foreground).toBe('rgb(231, 71, 50)')
    expect(ratio, channel).toBeGreaterThanOrEqual(3)
    expect(width, channel).toBeGreaterThanOrEqual(44)
    expect(height, channel).toBeGreaterThanOrEqual(44)

    if (channel === 'email') {
      expect(await link.getAttribute('target')).toBeNull()
      const href = new URL((await link.getAttribute('href'))!)
      expect(href.protocol).toBe('mailto:')
      expect(href.pathname).toBe(social.email)
      expect(href.searchParams.get('subject')).toBe(copy.emailSubject)
      expect(href.searchParams.get('body')).toBe(copy.emailBody)
      expect(href.search).toBe(
        `?subject=${encodeURIComponent(copy.emailSubject)}&body=${encodeURIComponent(copy.emailBody)}`,
      )
    } else {
      await expect(link).toHaveAttribute('target', '_blank')
      await expect(link).toHaveAttribute('rel', 'noopener noreferrer')
    }

    if (channel === 'whatsapp') {
      expect(new URL(hrefs.whatsapp).searchParams.get('text')).toBe(
        copy.whatsappMessage,
      )
    }
  }

  const email = section.getByRole('link', { name: copy.links.email })
  const tooltip = section.locator('#contact-email-address')
  await expect(tooltip).toBeHidden()
  await email.focus()
  await expect(tooltip).toBeVisible()
  await expect(tooltip).toContainText(`${copy.emailTooltip} ${social.email}`)
  await expect(email).toHaveCSS('transform', 'none')
  await expect(email).toHaveCSS('transition-duration', '0s')
  return hrefs
}

test('AC-6: the four contact options are accessible and the messages follow the selected language', async ({
  page,
}) => {
  await page.goto('/#contact')
  const portuguese = await checkContact(page, pt.contact)
  await page.getByRole('switch').click()
  await expect(page).toHaveURL(/\/en#contact$/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  const english = await checkContact(page, en.contact)
  expect(english.whatsapp).not.toBe(portuguese.whatsapp)
  expect(english.email).not.toBe(portuguese.email)
})

test('the email tooltip also appears on hover and the keyboard focus is visible', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'Desktop Chrome')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/#contact')
  const section = page.locator('#contact')
  const email = section.getByRole('link', { name: pt.contact.links.email })
  const whatsapp = section.getByRole('link', {
    name: pt.contact.links.whatsapp,
  })
  const tooltip = section.locator('#contact-email-address')
  await email.hover()
  await expect(tooltip).toBeVisible()
  await expect
    .poll(() =>
      email.evaluate((element) => {
        const transform = new DOMMatrix(getComputedStyle(element).transform)
        return transform.m11 > 1 && transform.m42 < 0
      }),
    )
    .toBe(true)

  await page.mouse.move(0, 0)
  await whatsapp.focus()
  await page.keyboard.press('Tab')
  await expect(email).toBeFocused()
  await expect(email).toHaveCSS('outline-width', '2px')
  await expect(tooltip).toBeVisible()
})
