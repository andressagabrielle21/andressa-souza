import { GITHUB_OWNER } from '../../src/content/projects'
import type { GitHubRepository } from '../../src/lib/github'

export function repo(
  name: string,
  overrides: Partial<GitHubRepository> = {},
): GitHubRepository {
  return {
    name,
    description: null,
    language: 'TypeScript',
    topics: [],
    stargazers_count: 0,
    html_url: `https://github.com/${GITHUB_OWNER}/${name}`,
    homepage: null,
    fork: false,
    archived: false,
    pushed_at: '2026-01-01T00:00:00Z',
    ...overrides,
  }
}
