import { Suspense } from 'react'
import { DeferredProjectsCarousel } from '@/components/ProjectsCarousel/DeferredProjectsCarousel'
import { ProjectSkeleton } from '@/components/ProjectsCarousel/ProjectSkeleton'
import { GITHUB_PROJECTS_URL } from '@/content/projects'
import type { Dictionary } from '@/i18n'
import { getProjects } from '@/lib/github'

type Labels = Dictionary['projects']

async function ProjectResults({ labels }: { labels: Labels }) {
  const { projects, offline } = await getProjects()

  return (
    <>
      {projects.length ? (
        <DeferredProjectsCarousel projects={projects} labels={labels} />
      ) : (
        <p className="project-stage project-empty" role="status">
          {labels.empty}
        </p>
      )}
      <div className="project-notice">
        {offline && <p role="status">{labels.error}</p>}
      </div>
    </>
  )
}

export function Projects({
  heading,
  labels,
}: {
  heading: string
  labels: Labels
}) {
  return (
    <section
      id="projects"
      className="portfolio-section projects"
      aria-labelledby="projects-heading"
      tabIndex={-1}
    >
      <h2 id="projects-heading" className="section-title">
        {heading}
      </h2>
      <div className="projects-content">
        <Suspense
          fallback={
            <>
              <ProjectSkeleton label={labels.loading} />
              <div className="project-notice" />
            </>
          }
        >
          <ProjectResults labels={labels} />
        </Suspense>
        <a
          className="projects-all"
          href={GITHUB_PROJECTS_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {labels.all}
          <span className="sr-only"> {labels.newTab}</span>
        </a>
      </div>
    </section>
  )
}
