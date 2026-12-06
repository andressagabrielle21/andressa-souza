import 'server-only'
import { unstable_cache } from 'next/cache'
import { z } from 'zod'
import { GITHUB_OWNER, PINNED_REPOS, type Project } from '@/content/projects'
import { fallbackRepositories } from '@/content/projects.fallback'
import { env } from './env'

const repositorySchema = z.object({
  name: z.string().min(1),
  description: z.string().nullable(),
  language: z.string().nullable(),
  topics: z.array(z.string()),
  stargazers_count: z.number().int().nonnegative(),
  html_url: z.string(),
  homepage: z.string().nullable(),
  fork: z.boolean(),
  archived: z.boolean(),
  pushed_at: z.iso.datetime({ offset: true }).nullable(),
})

export type GitHubRepository = z.infer<typeof repositorySchema>

const revalidate = 3600
const projectsTest =
  process.env.NODE_ENV === 'development' &&
  process.env.PLAYWRIGHT_PROJECTS === '1'
const pinnedRanks = new Map<string, number>(
  PINNED_REPOS.map((name, index) => [name.toLowerCase(), index]),
)

function safeUrl(value: string | null) {
  if (!value) return null
  try {
    const url = new URL(value)
    const allowedHost =
      url.hostname === 'github.com' || url.hostname.endsWith('.vercel.app')
    return url.protocol === 'https:' &&
      allowedHost &&
      !url.username &&
      !url.password &&
      !url.port
      ? url.href
      : null
  } catch {
    return null
  }
}

export function selectProjects(repositories: GitHubRepository[]): Project[] {
  const selected = new Map<
    string,
    { project: Project; rank: number; pushedAt: number }
  >()

  for (const repository of repositories) {
    const name = repository.name.toLowerCase()
    if (
      repository.fork ||
      repository.archived ||
      name === 'andressa-souza' ||
      selected.has(name)
    )
      continue

    const codeUrl = safeUrl(repository.html_url)
    if (!codeUrl) continue

    const rank = pinnedRanks.get(name)
    selected.set(name, {
      project: {
        name: repository.name,
        description: repository.description?.trim() || null,
        language: repository.language,
        topics: repository.topics.slice(0, 3),
        stars: repository.stargazers_count,
        codeUrl,
        demoUrl: safeUrl(repository.homepage),
        featured: rank !== undefined,
      },
      rank: rank ?? PINNED_REPOS.length,
      pushedAt: repository.pushed_at ? Date.parse(repository.pushed_at) : 0,
    })
  }

  return [...selected.values()]
    .sort((a, b) => a.rank - b.rank || b.pushedAt - a.pushedAt)
    .slice(0, 12)
    .map(({ project }) => project)
}

async function fetchGitHub(path: string) {
  const headers = new Headers({
    Accept: 'application/vnd.github+json',
    'X-GitHub-Api-Version': '2022-11-28',
  })
  if (env.GITHUB_TOKEN)
    headers.set('Authorization', `Bearer ${env.GITHUB_TOKEN}`)

  return fetch(`https://api.github.com${path}`, {
    headers,
    redirect: 'error',
    signal: AbortSignal.timeout(5000),
    ...(projectsTest ? { cache: 'no-store' } : { next: { revalidate } }),
  })
}

async function fetchProjects() {
  const response = await fetchGitHub(
    `/users/${GITHUB_OWNER}/repos?per_page=100&sort=pushed`,
  )
  if (!response.ok)
    throw new Error(`GitHub repositories: HTTP ${response.status}`)
  const repositories = repositorySchema.array().parse(await response.json())
  const names = new Set(repositories.map(({ name }) => name.toLowerCase()))

  const missing = await Promise.all(
    PINNED_REPOS.filter((name) => !names.has(name.toLowerCase())).map(
      async (name) => {
        const pinned = await fetchGitHub(`/repos/${GITHUB_OWNER}/${name}`)
        if (pinned.status === 404) return []
        if (!pinned.ok)
          throw new Error(`GitHub pinned repository: HTTP ${pinned.status}`)
        return [repositorySchema.parse(await pinned.json())]
      },
    ),
  )

  return selectProjects([...repositories, ...missing.flat()])
}

// Cache only validated results so a failed refresh retains the last good result.
const cachedProjects = unstable_cache(fetchProjects, ['github-projects-v1'], {
  revalidate,
})

export async function getProjects() {
  try {
    const projects = await (projectsTest ? fetchProjects() : cachedProjects())
    return { projects, offline: false }
  } catch {
    return { projects: selectProjects(fallbackRepositories), offline: true }
  }
}
