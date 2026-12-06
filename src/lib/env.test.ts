import { afterEach, describe, expect, it, vi } from 'vitest'

vi.mock('server-only', () => ({}))

afterEach(() => {
  vi.unstubAllEnvs()
  vi.resetModules()
})

describe('GITHUB_TOKEN', () => {
  it.each([undefined, '', '   '])('is optional (%j)', async (value) => {
    vi.stubEnv('GITHUB_TOKEN', value)
    const { env } = await import('./env')

    expect(env.GITHUB_TOKEN).toBeUndefined()
  })

  it('trims surrounding whitespace', async () => {
    vi.stubEnv('GITHUB_TOKEN', ' test-token ')
    const { env } = await import('./env')

    expect(env.GITHUB_TOKEN).toBe('test-token')
  })
})
