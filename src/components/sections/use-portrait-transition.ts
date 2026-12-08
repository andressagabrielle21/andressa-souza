'use client'

import { useEffect, type RefObject } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-motion-preference'

export function usePortraitTransition(
  homeFrame: RefObject<HTMLDivElement | null>,
) {
  const reducedMotion = usePrefersReducedMotion()

  useEffect(() => {
    if (reducedMotion) return
    const source = homeFrame.current
    const destination =
      document.querySelector<HTMLImageElement>('.about-portrait')
    const about = destination?.closest('section')
    if (!source || !destination || !about) return

    let floating: HTMLImageElement | undefined
    let frame = 0

    const clear = () => {
      floating?.remove()
      floating = undefined
      source.removeAttribute('data-portrait-in-flight')
      destination.removeAttribute('data-portrait-in-flight')
    }

    const update = () => {
      frame = 0
      const scroll = window.scrollY
      const sectionTop = about.getBoundingClientRect().top
      const inset = parseFloat(getComputedStyle(about).scrollMarginTop) || 0
      const distance = Math.max(1, sectionTop + scroll - inset)
      const progress = scroll / distance

      if (
        progress <= 0 ||
        progress >= 1 ||
        document.documentElement.dataset.homeIntro
      ) {
        if (floating) clear()
        return
      }

      const start = source.getBoundingClientRect()
      const end = destination.getBoundingClientRect()
      if (!floating) {
        floating = destination.cloneNode(false) as HTMLImageElement
        floating.className = 'portrait-in-flight'
        floating.loading = 'eager'
        floating.setAttribute('aria-hidden', 'true')
        document.body.append(floating)
        source.setAttribute('data-portrait-in-flight', '')
        destination.setAttribute('data-portrait-in-flight', '')
      }

      // Interpolate between the frames as they appear at their respective scroll stops.
      const t = progress * progress * (3 - 2 * progress)
      const x = start.x + (end.x - start.x) * t
      const startY = start.y + scroll
      const endY = end.y + scroll - distance
      const y = startY + (endY - startY) * t
      const scale = (start.width + (end.width - start.width) * t) / end.width
      floating.style.width = `${end.width}px`
      floating.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${scale})`
    }

    function schedule() {
      if (!frame) frame = window.requestAnimationFrame(update)
    }

    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)
    schedule()
    return () => {
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      window.cancelAnimationFrame(frame)
      clear()
    }
  }, [homeFrame, reducedMotion])
}
