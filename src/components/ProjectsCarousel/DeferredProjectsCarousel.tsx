'use client'

import dynamic from 'next/dynamic'
import { Suspense, useEffect, useRef, useState } from 'react'
import type { Project } from '@/content/projects'
import type { Dictionary } from '@/i18n'
import { ProjectSkeleton } from './ProjectSkeleton'

const ProjectsCarousel = dynamic(() => import('./ProjectsCarousel'))

export function DeferredProjectsCarousel({
  projects,
  labels,
}: {
  projects: Project[]
  labels: Dictionary['projects']
}) {
  const target = useRef<HTMLDivElement>(null)
  const [nearViewport, setNearViewport] = useState(false)
  const skeleton = <ProjectSkeleton label={labels.loading} />

  useEffect(() => {
    const element = target.current
    if (!element) return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setNearViewport(true)
          observer.disconnect()
        }
      },
      { rootMargin: '300px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={target}>
      <Suspense fallback={skeleton}>
        {nearViewport ? (
          <ProjectsCarousel projects={projects} labels={labels} />
        ) : (
          skeleton
        )}
      </Suspense>
    </div>
  )
}
