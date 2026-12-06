'use client'

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { useFineMotionPointer } from '@/lib/use-motion-preference'

export function HeroMotion({
  emblem,
  name,
  role,
  mark,
  portrait,
}: {
  emblem: ReactNode
  name: ReactNode
  role: ReactNode
  mark: ReactNode
  portrait: ReactNode
}) {
  const enabled = useFineMotionPointer()
  const frame = useRef<HTMLDivElement>(null)

  function reset() {
    frame.current?.style.removeProperty('transform')
  }

  useEffect(() => {
    if (!enabled) reset()
  }, [enabled])

  function move(event: PointerEvent<HTMLDivElement>) {
    if (!enabled || event.pointerType !== 'mouse' || !frame.current) return
    const { left, top, width, height } =
      event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - left) / width - 0.5) * 14
    const y = ((event.clientY - top) / height - 0.5) * 14
    frame.current.style.transform = `perspective(600px) translate(${x}px, ${y}px) rotateX(${-y * 0.35}deg) rotateY(${x * 0.35}deg)`
  }

  return (
    <section
      id="home"
      className="portfolio-section hero"
      aria-labelledby="home-heading"
      tabIndex={-1}
    >
      <div className="hero-copy">
        {emblem}
        <div data-motion-entry>{name}</div>
        <div data-motion-entry>{role}</div>
      </div>
      <div
        className="hero-art"
        data-motion-entry
        onPointerMove={move}
        onPointerLeave={reset}
      >
        {mark}
        <div ref={frame} className="hero-portrait-frame">
          {portrait}
        </div>
      </div>
    </section>
  )
}
