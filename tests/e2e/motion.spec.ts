import { expect, test, type Locator } from '@playwright/test'

test.use({ locale: 'pt-BR' })

async function pose(target: Locator) {
  return target.evaluate((element) => {
    const transform = getComputedStyle(element).transform
    const matrix =
      transform === 'none'
        ? new DOMMatrixReadOnly()
        : new DOMMatrixReadOnly(transform)
    return {
      x: matrix.m41,
      y: matrix.m42,
      tilted: Math.abs(matrix.m13) > 0.001 || Math.abs(matrix.m23) > 0.001,
    }
  })
}

test('desktop pointer moves and tilts the portrait, then resets it', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'Desktop Chrome')
  await page.goto('/')
  const portrait = page.locator('.hero-portrait-frame')
  const art = page.locator('.hero-art')
  await expect(art).toHaveCSS('transform', 'none')
  const bounds = (await art.boundingBox())!
  await page.mouse.move(
    bounds.x + bounds.width * 0.8,
    bounds.y + bounds.height * 0.3,
  )
  await expect
    .poll(async () => {
      const value = await pose(portrait)
      return value.x > 1 && value.y < -1 && value.tilted
    })
    .toBe(true)

  await page.mouse.move(0, 0)
  await expect.poll(() => pose(portrait)).toEqual({ x: 0, y: 0, tilted: false })
})

test('About reveals words in view once', async ({ page }, info) => {
  test.skip(info.project.name !== 'Desktop Chrome')
  await page.goto('/')
  const words = page.locator('.about-words span')
  await expect(words.last()).toHaveCSS('opacity', '0.8')
  await page.locator('.about-words').scrollIntoViewIfNeeded()
  await expect(words.last()).toHaveCSS('opacity', '1')
  await expect(words.last()).toHaveCSS('transform', 'none')
  await page.locator('#home-heading').scrollIntoViewIfNeeded()
  await expect(words.last()).toHaveCSS('opacity', '1')
})

test('touch pointers leave the portrait still', async ({ page }, info) => {
  test.skip(info.project.name === 'Desktop Chrome')
  await page.goto('/')
  const portrait = page.locator('.hero-portrait-frame')
  const art = page.locator('.hero-art')
  const bounds = (await art.boundingBox())!
  await art.dispatchEvent('pointermove', {
    pointerType: 'touch',
    clientX: bounds.x + bounds.width * 0.9,
    clientY: bounds.y + bounds.height * 0.2,
  })
  await expect(portrait).toHaveCSS('transform', 'none')
})

test('reduced motion keeps the portrait and About static', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto('/')
  const art = page.locator('.hero-art')
  const bounds = (await art.boundingBox())!
  await page.mouse.move(
    bounds.x + bounds.width * 0.8,
    bounds.y + bounds.height * 0.3,
  )
  await expect(art).toHaveCSS('transform', 'none')
  await expect(page.locator('.hero-portrait-frame')).toHaveCSS(
    'transform',
    'none',
  )
  await page.locator('.about-words').scrollIntoViewIfNeeded()
  const word = page.locator('.about-words span').last()
  await expect(word).toHaveCSS('opacity', '1')
  await expect(word).toHaveCSS('transform', 'none')
})
