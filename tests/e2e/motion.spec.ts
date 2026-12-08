import { expect, test, type Locator } from '@playwright/test'

test.use({ locale: 'pt-BR' })

test('the home opens with a centered logo before revealing the title and menu', async ({
  page,
}, info) => {
  test.skip(info.project.name !== 'Desktop Chrome')
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  let release!: () => void
  const scriptsReady = new Promise<void>((resolve) => {
    release = resolve
  })
  await page.route('**/_next/static/chunks/*.js', async (route) => {
    await scriptsReady
    await route.continue()
  })
  const logo = page.locator('.hero-mark')
  try {
    await page.goto('/', { waitUntil: 'commit' })
    await expect(page.locator('html')).toHaveAttribute(
      'data-home-intro',
      'center',
    )
    const bounds = (await logo.boundingBox())!
    const viewport = page.viewportSize()!
    expect(bounds.x + bounds.width / 2).toBeCloseTo(viewport.width / 2, 0)
    expect(bounds.y + bounds.height / 2).toBeCloseTo(viewport.height / 2, 0)
    const corner = await page.screenshot({
      clip: {
        x: Math.ceil(bounds.x) + 2,
        y: Math.ceil(bounds.y) + 2,
        width: 1,
        height: 1,
      },
      scale: 'css',
    })
    const pixel = await page.evaluate(async (png) => {
      const image = new Image()
      image.src = `data:image/png;base64,${png}`
      await image.decode()
      const canvas = document.createElement('canvas')
      const context = canvas.getContext('2d')!
      context.drawImage(image, 0, 0)
      return Array.from(context.getImageData(0, 0, 1, 1).data)
    }, corner.toString('base64'))
    expect(pixel).toEqual([255, 255, 225, 255])
    await expect(page.locator('.header-bar')).toBeHidden()
    await expect(page.locator('#home-heading')).toBeHidden()
  } finally {
    release()
  }
  await expect(page.locator('html')).toHaveAttribute(
    'data-home-intro',
    'reveal',
  )
  await expect(page.locator('#home-heading')).toBeVisible()
  await expect(page.locator('.header-bar')).toBeVisible()
  expect((await logo.boundingBox())!.x).toBeGreaterThan(
    page.viewportSize()!.width / 2,
  )
})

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

test('the circular portrait grows from Home to About and settles in its destination', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' })
  await page.goto('/')
  await expect(page.locator('html[data-home-intro]')).toHaveCount(0)
  const home = page.locator('.hero-portrait')
  const about = page.locator('.about-portrait')
  const moving = page.locator('.portrait-in-flight')
  const initial = (await home.boundingBox())!.width
  const final = (await about.boundingBox())!.width
  async function scroll(progress: number) {
    await page.locator('#about').evaluate((section, ratio) => {
      const top = section.getBoundingClientRect().top + window.scrollY
      const inset = parseFloat(getComputedStyle(section).scrollMarginTop) || 0
      window.scrollTo({
        top: Math.ceil((top - inset) * ratio),
        behavior: 'instant',
      })
    }, progress)
  }

  await scroll(0.5)
  await expect(moving).toHaveCSS('border-top-left-radius', '50%')
  const middle = (await moving.boundingBox())!.width
  expect(middle).toBeGreaterThan(initial)
  expect(middle).toBeLessThan(final)
  await scroll(1)
  await expect(moving).toHaveCount(0)
  await expect(about).toHaveCSS('opacity', '1')
  await expect(about).toHaveAttribute('src', /portrait-yellow/)
  await expect(page.locator('html')).toHaveCSS('scroll-behavior', 'smooth')
  expect(
    await page
      .locator('.hero-name')
      .evaluate(
        (element) => getComputedStyle(element, '::after').animationName,
      ),
  ).toBe('hero-caret')
})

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
  await expect(page.locator('.portrait-in-flight')).toHaveCount(0)
})
