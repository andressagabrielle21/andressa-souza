'use client'

import useEmblaCarousel from 'embla-carousel-react'
import * as m from 'framer-motion/m'
import { useEffect, useState, type KeyboardEvent } from 'react'
import type { Project } from '@/content/projects'
import type { Dictionary } from '@/i18n'
import { scaleIn } from '@/lib/motion'
import { usePrefersReducedMotion } from '@/lib/use-motion-preference'
import { MotionProvider } from '@/components/MotionProvider'

function formatLabel(template: string, index: number, total: number) {
  return template
    .replace('{index}', String(index))
    .replace('{total}', String(total))
}

export default function ProjectsCarousel({
  projects,
  labels,
}: {
  projects: Project[]
  labels: Dictionary['projects']
}) {
  const [viewportRef, embla] = useEmblaCarousel({
    align: 'center',
    loop: projects.length > 1,
    containScroll: false,
    duration: 36,
    inViewThreshold: 0.5,
    breakpoints: {
      '(prefers-reduced-motion: reduce)': { duration: 0 },
    },
  })
  const reduce = usePrefersReducedMotion()
  const [state, setState] = useState({
    selected: 0,
    visible: [] as number[],
  })
  // Embla needs spare slides to wrap when the originals all fit in the viewport.
  const slides =
    projects.length > 1 && projects.length <= 3
      ? [...projects, ...projects, ...projects]
      : projects
  const total = projects.length
  const current = state.selected % total
  const visibleProjects = new Map(
    state.visible.map((index) => [index % total, index]),
  )
  if (state.visible.includes(state.selected)) {
    visibleProjects.set(current, state.selected)
  }

  useEffect(() => {
    if (!embla) return
    function synchronize() {
      if (!embla) return
      setState({
        selected: embla.selectedScrollSnap(),
        visible: embla.slidesInView(),
      })
    }
    const frame = requestAnimationFrame(synchronize)
    embla
      .on('select', synchronize)
      .on('reInit', synchronize)
      .on('slidesInView', synchronize)
    return () => {
      cancelAnimationFrame(frame)
      embla
        .off('select', synchronize)
        .off('reInit', synchronize)
        .off('slidesInView', synchronize)
    }
  }, [embla])

  useEffect(() => {
    if (!embla) return
    const viewport = embla.rootNode()
    let lastStep = -Infinity

    function onWheel(event: WheelEvent) {
      if (!embla || event.ctrlKey || !event.cancelable) return
      const delta =
        Math.abs(event.deltaX) > Math.abs(event.deltaY)
          ? event.deltaX
          : event.deltaY
      if (Math.abs(delta) < 2) return
      if (event.timeStamp - lastStep < 350) {
        event.preventDefault()
        return
      }
      const forward = delta > 0
      if (!(forward ? embla.canScrollNext() : embla.canScrollPrev())) return
      event.preventDefault()
      lastStep = event.timeStamp
      if (forward) embla.scrollNext()
      else embla.scrollPrev()
    }

    viewport.addEventListener('wheel', onWheel, { passive: false })
    return () => viewport.removeEventListener('wheel', onWheel)
  }, [embla])

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    if (!embla || (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight'))
      return
    const next = event.key === 'ArrowRight'
    if (!(next ? embla.canScrollNext() : embla.canScrollPrev())) return
    event.preventDefault()
    if (next) embla.scrollNext()
    else embla.scrollPrev()
  }

  return (
    <MotionProvider>
      <div
        className="project-stage"
        role="region"
        aria-label={labels.carouselLabel}
        aria-roledescription={labels.carousel}
      >
        <div className="project-viewport" ref={viewportRef}>
          <div className="project-track">
            {slides.map((project, index) => (
              <div
                key={`${project.name}-${index}`}
                className="project-slide"
                data-active={index === state.selected || undefined}
                role="group"
                aria-roledescription={labels.slide}
                aria-label={formatLabel(
                  labels.position,
                  (index % total) + 1,
                  total,
                )}
                inert={
                  state.visible.length > 0 &&
                  visibleProjects.get(index % total) !== index
                }
              >
                <m.article
                  className="project-card"
                  data-featured={project.featured || undefined}
                  variants={scaleIn}
                  initial={reduce ? false : 'rest'}
                  whileInView={reduce ? undefined : 'enter'}
                  viewport={{ once: true, amount: 0.4 }}
                  data-motion-entry
                >
                  <div className="project-card-heading">
                    {project.featured && (
                      <span className="project-featured">
                        {labels.featured}
                      </span>
                    )}
                    <h3>{project.name}</h3>
                  </div>
                  <p className="project-description">
                    {project.description ?? labels.noDescription}
                  </p>
                  <p className="project-stats">
                    {project.language && <span>{project.language}</span>}
                    <span>
                      <span aria-hidden="true">★ {project.stars}</span>
                      <span className="sr-only">
                        {labels.stars.replace('{count}', String(project.stars))}
                      </span>
                    </span>
                  </p>
                  <ul className="project-topics">
                    {project.topics.map((topic) => (
                      <li key={topic}>{topic}</li>
                    ))}
                  </ul>
                  <div className="project-actions">
                    <a
                      href={project.codeUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {labels.code}
                      <span className="sr-only"> {labels.newTab}</span>
                    </a>
                    {project.demoUrl && (
                      <a
                        href={project.demoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {labels.demo}
                        <span className="sr-only"> {labels.newTab}</span>
                      </a>
                    )}
                  </div>
                </m.article>
              </div>
            ))}
          </div>
        </div>
        <div className="project-arrows">
          <button
            type="button"
            aria-label={labels.previous}
            aria-disabled={total < 2}
            onClick={() => embla?.scrollPrev()}
            onKeyDown={move}
          >
            <span aria-hidden="true">←</span>
          </button>
          <button
            type="button"
            aria-label={labels.next}
            aria-disabled={total < 2}
            onClick={() => embla?.scrollNext()}
            onKeyDown={move}
          >
            <span aria-hidden="true">→</span>
          </button>
        </div>
      </div>
    </MotionProvider>
  )
}
