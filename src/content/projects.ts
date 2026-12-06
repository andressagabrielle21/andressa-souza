export const GITHUB_OWNER = 'andressagabrielle21'
export const GITHUB_PROJECTS_URL = `https://github.com/${GITHUB_OWNER}?tab=repositories`
export const PINNED_REPOS = ['myMovies-mobile'] as const

export type Project = {
  name: string
  description: string | null
  language: string | null
  topics: string[]
  stars: number
  codeUrl: string
  demoUrl: string | null
  featured: boolean
}
