'use client'

import { Fragment, useEffect, useRef, type CSSProperties } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-motion-preference'

export function AboutReveal({ description }: { description: string }) {
  const reduce = usePrefersReducedMotion()
  const paragraph = useRef<HTMLParagraphElement>(null)
  const words = description.split(' ')
  const step = Math.min(0.019, 0.45 / Math.max(1, words.length - 1))

  useEffect(() => {
    const element = paragraph.current
    if (reduce || !element || element.hasAttribute('data-revealed')) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        element.setAttribute('data-revealed', '')
        observer.disconnect()
      },
      { threshold: 0.4 },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [reduce])

  return (
    <p className="about-words" ref={paragraph}>
      {words.map((word, index) => (
        <Fragment key={index}>
          {index > 0 && ' '}
          <span
            data-motion-entry
            style={{ '--word-delay': `${index * step}s` } as CSSProperties}
          >
            {word}
          </span>
        </Fragment>
      ))}
    </p>
  )
}
