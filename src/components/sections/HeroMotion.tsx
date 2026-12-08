'use client'

import { useEffect, useRef, type PointerEvent, type ReactNode } from 'react'
import { useFineMotionPointer } from '@/lib/use-motion-preference'
import { homeIntro, motionEase } from '@/lib/motion'
import { usePortraitTransition } from './use-portrait-transition'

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
  const logoFrame = useRef<HTMLDivElement>(null)
  usePortraitTransition(frame)

  useEffect(() => {
    const root = document.documentElement
    const wrapper = logoFrame.current
    const logo = wrapper?.querySelector('img')
    if (root.dataset.homeIntro !== 'center' || !wrapper || !logo) return
    const logoSurface = wrapper

    let timer: number | undefined
    let flight: Animation | undefined
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)')

    function finish() {
      window.clearTimeout(timer)
      delete root.dataset.homeIntro
      flight?.cancel()
    }

    function moveLogo() {
      if (root.dataset.homeIntro !== 'center') return
      timer = window.setTimeout(() => {
        const start = logoSurface.getBoundingClientRect()
        root.dataset.homeIntro = 'flight'
        const end = logoSurface.getBoundingClientRect()
        const x = start.x + (start.width - end.width) / 2 - end.x
        const y = start.y + (start.height - end.height) / 2 - end.y
        flight = logoSurface.animate(
          [
            {
              transform: `translate(${x}px, ${y}px) scale(${start.width / end.width})`,
            },
            { transform: 'none' },
          ],
          { duration: homeIntro.travel, easing: motionEase },
        )
        flight.onfinish = () => {
          if (root.dataset.homeIntro !== 'flight') return
          root.dataset.homeIntro = 'reveal'
          timer = window.setTimeout(finish, homeIntro.name + homeIntro.role)
        }
      }, homeIntro.hold)
    }

    function onScroll() {
      if (window.scrollY > 12) finish()
    }

    if (logo.complete && logo.naturalWidth) moveLogo()
    else logo.addEventListener('load', moveLogo, { once: true })
    logo.addEventListener('error', finish, { once: true })
    window.addEventListener('keydown', finish, { once: true })
    window.addEventListener('scroll', onScroll, { passive: true })
    motion.addEventListener('change', finish)
    return () => {
      logo.removeEventListener('load', moveLogo)
      logo.removeEventListener('error', finish)
      window.removeEventListener('keydown', finish)
      window.removeEventListener('scroll', onScroll)
      motion.removeEventListener('change', finish)
      window.clearTimeout(timer)
      flight?.cancel()
      if (root.dataset.homeIntro !== 'center') delete root.dataset.homeIntro
    }
  }, [])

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
      <div className="hero-art" onPointerMove={move} onPointerLeave={reset}>
        <div className="hero-logo-slot">
          <div className="hero-logo-frame" ref={logoFrame}>
            {mark}
          </div>
        </div>
        <div ref={frame} className="hero-portrait-frame">
          {portrait}
        </div>
      </div>
    </section>
  )
}
