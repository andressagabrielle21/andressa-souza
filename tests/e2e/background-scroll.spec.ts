import { expect, test, type Page } from '@playwright/test'
import { backgroundText } from '../../src/content/bgText'

test.use({ locale: 'pt-BR' })

const layer = '.background-scroll'
const text = '.background-scroll-text'

function addMeasurementStyle(page: Page, content: string) {
  return page.evaluateHandle((css) => {
    const nonce =
      document.querySelector<HTMLScriptElement>('script[nonce]')?.nonce
    if (!nonce) throw new Error('Missing CSP nonce for measurement styles')

    const style = document.createElement('style')
    style.nonce = nonce
    style.textContent = css
    document.head.append(style)
    return style
  }, content)
}

async function scrollToProgress(page: Page, progress: number) {
  await page.evaluate((value) => {
    const root = document.scrollingElement!
    window.scrollTo({
      top: (root.scrollHeight - innerHeight) * value,
      behavior: 'instant',
    })
  }, progress)
}

async function freezeAt(page: Page, progress: number) {
  await page.locator(text).evaluate(async (element, value) => {
    const animation = element.getAnimations()[0]
    animation.pause()
    await animation.ready
    animation.currentTime =
      Number(animation.effect!.getTiming().duration) * value
  }, progress)
}

test('the complete phrase loops horizontally at the bottom without scrolling the page', async ({
  page,
}) => {
  await page.goto('/')
  const background = page.locator(layer)
  const track = page.locator(text)
  await expect(page.locator('html')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 225)',
  )
  await expect(background).toHaveAttribute('aria-hidden', 'true')
  await expect(background).toHaveCSS('position', 'fixed')
  await expect(background).toHaveCSS('pointer-events', 'none')
  await expect(track).toHaveCSS('animation-iteration-count', 'infinite')
  await expect(track).toHaveCSS('font-style', 'italic')
  await expect(track).toHaveCSS('-webkit-text-stroke-width', '0px')
  await expect(track.locator('span')).toHaveText([
    backgroundText,
    backgroundText,
  ])
  await page.evaluate(() => document.fonts.ready)

  const initial = (await track.boundingBox())!
  await expect
    .poll(async () => (await track.boundingBox())!.x)
    .toBeLessThan(initial.x - 1)
  const bottom = (await background.boundingBox())!.y
  await scrollToProgress(page, 1)
  expect((await background.boundingBox())!.y).toBeCloseTo(bottom, 0)
  expect(bottom).toBeGreaterThan(await page.evaluate(() => innerHeight * 0.65))

  await freezeAt(page, 0.99)
  const copyWidth = (await track.locator('span').first().boundingBox())!.width
  expect((await track.boundingBox())!.x).toBeCloseTo(-copyWidth * 0.99, -1)
})

test('the bottom strip keeps the same phrase and the language switch preserves the section', async ({
  page,
}) => {
  await page.goto('/#about')
  await expect(page.locator('#about')).toBeInViewport()
  await page.getByRole('switch').click()
  await expect(page).toHaveURL(/\/en#about$/)
  await expect(page.locator('#about')).toBeInViewport()
  await expect(page.locator(`${text} span`)).toHaveText([
    backgroundText,
    backgroundText,
  ])
})

test.describe('with reduced motion', () => {
  test.use({ reducedMotion: 'reduce' })

  test('the bottom strip runs at half speed while the hero stays static', async ({
    page,
  }) => {
    await page.goto('/')
    await expect(page.locator(text)).toHaveCSS('animation-duration', '96s')
    await expect(page.locator(text)).toHaveCSS(
      'animation-iteration-count',
      'infinite',
    )
    await expect(page.locator('.hero-art')).toHaveCSS('animation-name', 'none')
  })
})

for (const path of ['/', '/en']) {
  test(`foreground contrast over the moving background at ${path}`, async ({
    page,
  }, info) => {
    test.setTimeout(90_000)
    await page.goto(path)
    await expect(page.locator('html[data-home-intro]')).toHaveCount(0)
    await page.evaluate(() => document.fonts.ready)
    const foreground = 'main :is(h1, h2, p):not(.project-card *, .sr-only)'
    const hideForeground =
      'main, .site-header, .skip-link { visibility: hidden !important; }'

    for (const progress of [0, 0.5, 1]) {
      await scrollToProgress(page, progress)
      await freezeAt(page, progress === 1 ? 0.85 : progress)
      const frames: Buffer[] = []
      for (const style of [
        '',
        `${foreground} { -webkit-text-fill-color: transparent !important; }`,
        `${foreground} { -webkit-text-fill-color: #00ff00 !important; }`,
        hideForeground,
        `${hideForeground} ${layer} { visibility: hidden !important; }`,
      ]) {
        const stylesheet = await addMeasurementStyle(
          page,
          `
          :root { scrollbar-color: transparent transparent; }
          :root::-webkit-scrollbar-thumb { background: transparent; }
          [data-motion-entry] { transform: none !important; opacity: 1 !important; }
          ${style}
        `,
        )
        try {
          frames.push(await page.screenshot({ scale: 'css' }))
        } finally {
          await stylesheet.evaluate((element) => element.remove())
          await stylesheet.dispose()
        }
      }

      const result = await page.evaluate(
        async ({ images, selector }) => {
          const [painted, backdrop, mask, decoration, blank] =
            await Promise.all(
              images.map(async (image) => {
                const bitmap = new Image()
                bitmap.src = `data:image/png;base64,${image}`
                await bitmap.decode()
                const canvas = document.createElement('canvas')
                canvas.width = bitmap.width
                canvas.height = bitmap.height
                const context = canvas.getContext('2d')!
                context.drawImage(bitmap, 0, 0)
                return context.getImageData(0, 0, bitmap.width, bitmap.height)
              }),
            )
          const linear = Array.from({ length: 256 }, (_, value) => {
            const channel = value / 255
            return channel <= 0.04045
              ? channel / 12.92
              : ((channel + 0.055) / 1.055) ** 2.4
          })
          const luminance = (red: number, green: number, blue: number) =>
            linear[red] * 0.2126 +
            linear[green] * 0.7152 +
            linear[blue] * 0.0722
          const { width, height } = painted
          const decor = decoration.data
          const luminanceAt = (data: Uint8ClampedArray, i: number) =>
            luminance(data[i], data[i + 1], data[i + 2])
          const isStroke = (i: number) =>
            luminanceAt(decor, i) < luminanceAt(blank.data, i)
          let darkest = Infinity
          let darkestPixel = 0
          for (let i = 0; i < decor.length; i += 4) {
            if (!isStroke(i)) continue
            const value = luminanceAt(decor, i)
            if (value < darkest) {
              darkest = value
              darkestPixel = i / 4
            }
          }

          let minimum = Infinity
          let worstCase = Infinity
          let samples = 0
          let overStroke = 0
          for (const element of document.querySelectorAll(selector)) {
            const [r, g, b] = getComputedStyle(element)
              .color.match(/\d+/g)!
              .map(Number)
            const ink = luminance(r, g, b)
            const box = element.getBoundingClientRect()
            let elementSamples = 0
            for (
              let y = Math.max(0, Math.floor(box.top));
              y < Math.min(height, Math.ceil(box.bottom));
              y++
            ) {
              for (
                let x = Math.max(0, Math.floor(box.left));
                x < Math.min(width, Math.ceil(box.right));
                x++
              ) {
                const i = (y * width + x) * 4
                if (
                  mask.data[i] !== 0 ||
                  mask.data[i + 1] !== 255 ||
                  mask.data[i + 2] !== 0 ||
                  painted.data[i] !== r ||
                  painted.data[i + 1] !== g ||
                  painted.data[i + 2] !== b
                )
                  continue
                const surface = luminanceAt(backdrop.data, i)
                minimum = Math.min(
                  minimum,
                  (Math.max(surface, ink) + 0.05) /
                    (Math.min(surface, ink) + 0.05),
                )
                if (isStroke(i)) overStroke++
                elementSamples++
              }
            }

            samples += elementSamples
            worstCase = Math.min(worstCase, (darkest + 0.05) / (ink + 0.05))
          }
          return {
            minimum,
            worstCase,
            samples,
            overStroke,
            hasStroke: Number.isFinite(darkest),
            darkestAt: [darkestPixel % width, Math.floor(darkestPixel / width)],
          }
        },
        {
          images: frames.map((frame) => frame.toString('base64')),
          selector: foreground,
        },
      )

      expect(result.hasStroke, `visible contour at ${progress * 100}%`).toBe(
        true,
      )
      if (result.samples > 0) {
        expect(
          result.minimum,
          `actual backdrop at ${progress * 100}%`,
        ).toBeGreaterThanOrEqual(4.5)
      }
      expect(
        result.worstCase,
        `darkest contour at ${progress * 100}% (pixel ${result.darkestAt.join(', ')})`,
      ).toBeGreaterThanOrEqual(4.5)
      info.annotations.push({
        type: 'contrast',
        description: `${progress * 100}%: ${result.samples ? `${result.minimum.toFixed(2)}:1 measured` : 'no visible text'}, ${result.worstCase.toFixed(2)}:1 worst case, ${result.overStroke} ink pixels over the stroke`,
      })
    }
  })
}
