import { GITHUB_OWNER } from './projects'
import type { GitHubRepository } from '@/lib/github'

const repository = (name: string) => ({
  name,
  html_url: `https://github.com/${GITHUB_OWNER}/${name}`,
  fork: false,
  archived: false,
  topics: [],
  stargazers_count: 0,
})

export const fallbackRepositories: GitHubRepository[] = [
  {
    ...repository('myMovies-mobile'),
    description:
      'Mobile native app developed with React Native, TypeScript, Zustand, NativeWindCSS, Supabase Auth and TMDB API.',
    language: 'TypeScript',
    homepage: null,
    pushed_at: '2026-05-10T12:52:47Z',
  },
  {
    ...repository('soundAtlas'),
    description: null,
    language: 'JavaScript',
    homepage: 'https://sound-atlas-navy.vercel.app',
    pushed_at: '2026-11-06T11:05:32Z',
  },
  {
    ...repository('myMovies'),
    description:
      'API consuming Web App with React.js, TypeScript, TailwindCSS, Zustand and AppWriteDB.',
    language: 'TypeScript',
    homepage: null,
    pushed_at: '2025-12-09T12:45:22Z',
  },
  {
    ...repository('memory-card'),
    description:
      'Game developed with React.js, TypeScript and TailwindCSS to practice.',
    language: 'TypeScript',
    homepage: null,
    pushed_at: '2025-12-05T14:32:45Z',
  },
]
