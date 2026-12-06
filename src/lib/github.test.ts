import { describe, expect, it, vi } from 'vitest'
import { repo } from '../../tests/fixtures/github'
import { selectProjects } from './github'

vi.mock('server-only', () => ({}))
vi.mock('next/cache', () => ({
  unstable_cache: (callback: unknown) => callback,
}))

describe('selectProjects', () => {
  it('filters ineligible repositories and sorts by pin, then recent push before limiting', () => {
    const regular = Array.from({ length: 13 }, (_, index) =>
      repo(`regular-${index + 1}`, {
        pushed_at: `2026-02-${String(index + 1).padStart(2, '0')}T00:00:00Z`,
      }),
    )
    const projects = selectProjects([
      repo('archived', { archived: true }),
      repo('ANDRESSA-SOUZA'),
      repo('fork', { fork: true }),
      ...regular,
      repo('MYmovies-Mobile', { pushed_at: null }),
      repo('mymovies-mobile'),
    ])

    expect(projects).toHaveLength(12)
    expect(projects[0]).toMatchObject({
      name: 'MYmovies-Mobile',
      featured: true,
    })
    expect(projects.slice(1).map(({ name }) => name)).toEqual(
      regular
        .slice(2)
        .reverse()
        .map(({ name }) => name),
    )
  })

  it('permits only HTTPS GitHub and Vercel URLs and keeps three topics', () => {
    const projects = selectProjects([
      repo('valid', {
        homepage: 'https://project.vercel.app',
        topics: ['one', 'two', 'three', 'four'],
      }),
      repo('http', { homepage: 'http://project.vercel.app' }),
      repo('lookalike', { homepage: 'https://untrustedvercel.app' }),
      repo('bare', { homepage: 'https://vercel.app' }),
      repo('credentialed', { homepage: 'https://example.org@github.com/test' }),
      repo('other-code', { html_url: 'https://github.com.example.org/test' }),
      repo('malformed-code', { html_url: 'javascript:alert(1)' }),
    ])
    expect(projects.map(({ name, demoUrl }) => [name, demoUrl])).toEqual([
      ['valid', 'https://project.vercel.app/'],
      ['http', null],
      ['lookalike', null],
      ['bare', null],
      ['credentialed', null],
    ])
    expect(projects[0].topics).toEqual(['one', 'two', 'three'])
  })
})
