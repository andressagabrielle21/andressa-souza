import {
  expect,
  test,
  type NextFixture,
} from 'next/experimental/testmode/playwright'
import { GITHUB_OWNER } from '../../src/content/projects'
import { en } from '../../src/i18n/en'
import { repo } from '../fixtures/github'

const pinned = repo('myMovies-mobile', { pushed_at: '2025-03-01T00:00:00Z' })
const regular = [
  repo('third', { pushed_at: '2026-01-03T00:00:00Z' }),
  repo('newest', {
    pushed_at: '2026-01-05T00:00:00Z',
    homepage: 'https://demo.vercel.app',
  }),
  repo('second', { pushed_at: '2026-01-04T00:00:00Z' }),
  repo('fourth', { pushed_at: '2026-01-02T00:00:00Z' }),
]
const labels = en.projects

test.use({ reducedMotion: 'reduce' })

function mockGitHub(
  next: NextFixture,
  handle: (url: URL) => Response | Promise<Response>,
) {
  const requests: string[] = []
  next.onFetch((request) => {
    const url = new URL(request.url)
    if (url.hostname !== 'api.github.com') return 'continue'
    expect(request.headers.get('authorization')).toBeNull()
    requests.push(url.pathname + url.search)
    return handle(url)
  })
  return requests
}

test('AC-4 and AC-6b: shows 1/2/3 cards and navigates by controls, keyboard and drag', async ({
  page,
  next,
  browserName,
  context,
}, info) => {
  const compact = info.project.name !== 'Desktop Chrome'
  const requests = mockGitHub(next, () =>
    Response.json([regular[0], pinned, ...regular.slice(1)]),
  )
  const browserRequests: string[] = []
  page.on('request', (request) => {
    if (new URL(request.url()).hostname === 'api.github.com')
      browserRequests.push(request.url())
  })

  await page.setViewportSize({ width: compact ? 390 : 1280, height: 844 })
  await page.goto('/en#projects')
  await page.locator('#projects-heading').scrollIntoViewIfNeeded()
  const carousel = page.getByRole('region', { name: labels.carouselLabel })
  const viewport = carousel.locator('.project-viewport')
  const slides = carousel.locator('.project-slide:not([inert])')
  const active = carousel.locator('.project-slide[data-active]')
  const nextButton = carousel.getByRole('button', { name: labels.next })
  const previousButton = carousel.getByRole('button', { name: labels.previous })
  await expect(slides.first()).toHaveAttribute('aria-label', '1 of 5')
  await expect(active.getByRole('heading')).toHaveText('myMovies-mobile')
  await expect(slides.first().getByRole('heading')).toHaveText(
    'myMovies-mobile',
  )
  await expect(slides.first().getByText(labels.featured)).toBeVisible()
  await expect(slides.first().getByText(labels.noDescription)).toBeVisible()
  await expect(
    slides.first().getByRole('link', { name: /Code/ }),
  ).toHaveAttribute('rel', 'noopener noreferrer')

  await expect(nextButton).toHaveCSS('background-color', 'rgb(231, 71, 50)')
  if (browserName === 'webkit' && compact) {
    await viewport.dispatchEvent('wheel', { deltaX: 180, cancelable: true })
  } else {
    await viewport.hover()
    await page.mouse.wheel(compact ? 180 : 0, compact ? 0 : 180)
  }
  await expect(active.getByRole('heading')).toHaveText('newest')

  await expect(carousel.getByRole('button')).toHaveCount(2)
  await expect(active.locator('.project-card')).toHaveCSS('scale', '1.1')
  await previousButton.click()
  await expect(active.getByRole('heading')).toHaveText('myMovies-mobile')
  await previousButton.click()
  await expect(active.getByRole('heading')).toHaveText('fourth')
  await nextButton.click()
  await expect(active.getByRole('heading')).toHaveText('myMovies-mobile')

  for (const width of [390, 768, 1280]) {
    await page.setViewportSize({ width, height: 844 })
    await viewport.scrollIntoViewIfNeeded()
    await expect(active.getByRole('heading')).toHaveText('myMovies-mobile')
    for (const name of ['newest', 'fourth']) {
      await expect(
        carousel.locator('.project-card').filter({ hasText: name }),
      ).toBeInViewport()
    }
    if (width === 1280) {
      await expect(slides).toHaveCount(3)
      const activeCard = (await active.locator('.project-card').boundingBox())!
      const neighbor = (await slides
        .filter({ hasText: 'newest' })
        .locator('.project-card')
        .boundingBox())!
      const previous = (await previousButton.boundingBox())!
      const next = (await nextButton.boundingBox())!
      expect(activeCard.height).toBeGreaterThan(neighbor.height)
      expect(previous.x).toBeLessThan(activeCard.x)
      expect(next.x + next.width).toBeGreaterThan(
        activeCard.x + activeCard.width,
      )
    }
  }
  await page.setViewportSize({ width: 390, height: 844 })
  await expect(slides).toHaveCount(1)

  await nextButton.click()
  await expect(slides.first().getByRole('heading')).toHaveText('newest')
  await expect(
    slides.first().getByRole('link', { name: /Demo/ }),
  ).toHaveAttribute('href', 'https://demo.vercel.app/')
  await expect(
    slides.first().getByRole('link', { name: /Demo/ }),
  ).toHaveAttribute('rel', 'noopener noreferrer')
  await previousButton.click()
  await expect(slides.first().getByRole('heading')).toHaveText(
    'myMovies-mobile',
  )

  await nextButton.focus()
  await page.keyboard.press('ArrowRight')
  await expect(slides.first().getByRole('heading')).toHaveText('newest')
  await page.keyboard.press('ArrowLeft')
  await expect(slides.first().getByRole('heading')).toHaveText(
    'myMovies-mobile',
  )

  await viewport.scrollIntoViewIfNeeded()
  const box = (await viewport.boundingBox())!
  const x = box.x + box.width * 0.74
  const end = box.x + box.width * 0.26
  const y = box.y + box.height / 2
  expect(
    await viewport.evaluate(
      (element, point) =>
        element.contains(document.elementFromPoint(point.x, point.y)),
      { x, y },
    ),
  ).toBe(true)
  if (compact && browserName === 'chromium') {
    const cdp = await context.newCDPSession(page)
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [{ x, y }],
    })
    for (let step = 1; step <= 10; step++) {
      await cdp.send('Input.dispatchTouchEvent', {
        type: 'touchMove',
        touchPoints: [{ x: x + ((end - x) * step) / 10, y }],
      })
      await page.evaluate(() => new Promise(requestAnimationFrame))
    }
    await cdp.send('Input.dispatchTouchEvent', {
      type: 'touchEnd',
      touchPoints: [],
    })
    await cdp.detach()
  } else {
    await page.mouse.move(x, y)
    await page.mouse.down()
    await page.mouse.move(end, y, { steps: 12 })
    await page.mouse.up()
  }
  await expect(slides.first().getByRole('heading')).toHaveText('newest')
  expect(requests).toContain(
    `/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`,
  )
  expect(browserRequests).toEqual([])
})

test('look up the pin directly when absent from the listing', async ({
  page,
  next,
}) => {
  const requests = mockGitHub(next, (url) =>
    Response.json(url.pathname.startsWith('/users/') ? regular : pinned),
  )
  await page.goto('/en#projects')
  await page.locator('#projects-heading').scrollIntoViewIfNeeded()
  const carousel = page.getByRole('region', { name: labels.carouselLabel })
  await expect(
    carousel.getByRole('group', { name: '1 of 5' }).getByRole('heading'),
  ).toHaveText(pinned.name)
  expect(requests).toContain(`/repos/${GITHUB_OWNER}/myMovies-mobile`)
})

test('two projects still fill the desktop roll without duplicate accessible cards', async ({
  page,
  next,
}, info) => {
  test.skip(info.project.name !== 'Desktop Chrome')
  mockGitHub(next, () => Response.json([pinned, regular[1]]))
  await page.setViewportSize({ width: 1280, height: 844 })
  await page.goto('/en#projects')
  const carousel = page.getByRole('region', { name: labels.carouselLabel })
  const active = carousel.locator('.project-slide[data-active]')
  await expect(carousel.getByRole('button')).toHaveCount(2)
  await expect(carousel.locator('.project-slide:not([inert])')).toHaveCount(2)
  await carousel.getByRole('button', { name: labels.previous }).click()
  await expect(active.getByRole('heading')).toHaveText('newest')
  await carousel.getByRole('button', { name: labels.previous }).click()
  await expect(active.getByRole('heading')).toHaveText(pinned.name)
})

test('AC-4: renders the skeleton without shifting the section, then shows the offline fallback', async ({
  page,
  next,
}) => {
  let release!: () => void
  const pending = new Promise<void>((resolve) => {
    release = resolve
  })
  mockGitHub(next, async () => {
    await pending
    return new Response(null, { status: 503 })
  })
  try {
    await page.goto('/en#projects', { waitUntil: 'commit' })
    const skeleton = page.locator('#projects').getByRole('status')
    await expect(skeleton).toHaveText(labels.loading)
    await skeleton.scrollIntoViewIfNeeded()
    const contact = page.locator('#contact')
    const top = await contact.evaluate(
      (element) => element.getBoundingClientRect().top + scrollY,
    )
    release()

    const carousel = page.getByRole('region', { name: labels.carouselLabel })
    await expect(
      carousel.getByRole('group', { name: '1 of 4' }).getByRole('heading'),
    ).toHaveText(pinned.name)
    await expect(page.getByText(labels.error)).toBeVisible()
    await expect(
      page.getByRole('link', { name: /View all projects on GitHub/ }),
    ).toHaveAttribute('href', /github\.com/)
    expect(
      await contact.evaluate(
        (element) => element.getBoundingClientRect().top + scrollY,
      ),
    ).toBeCloseTo(top, 0)
  } finally {
    release()
  }
})

test('AC-4: renders the empty state when the API has no eligible repositories', async ({
  page,
  next,
}) => {
  mockGitHub(next, (url) =>
    url.pathname.startsWith('/users/')
      ? Response.json([repo('fork', { fork: true })])
      : new Response(null, { status: 404 }),
  )
  await page.goto('/en#projects')
  await expect(page.getByText(labels.empty)).toBeVisible()
  await expect(page.getByText(labels.error)).toHaveCount(0)
  await expect(
    page.getByRole('region', { name: labels.carouselLabel }),
  ).toHaveCount(0)
})
