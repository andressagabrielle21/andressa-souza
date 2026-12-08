import type { CSSProperties } from 'react'
import type { Variants } from 'framer-motion'

export const duration = {
  quick: 0.28,
  entrance: 0.5,
  deliberate: 0.68,
} as const

export const easing = [0.4, 0, 0.2, 1] as const
export const motionEase = `cubic-bezier(${easing.join(', ')})`
export const homeIntro = {
  hold: 340,
  travel: 780,
  name: 620,
  role: 680,
  fallback: 3800,
} as const

export const motionStyles = {
  '--motion-quick': `${duration.quick}s`,
  '--motion-entrance': `${duration.entrance}s`,
  '--motion-ease': motionEase,
  '--intro-name': `${homeIntro.name}ms`,
  '--intro-role': `${homeIntro.role}ms`,
} as CSSProperties

export const fadeUp = {
  rest: (keepVisible: boolean) => ({ opacity: keepVisible ? 1 : 0.8, y: 10 }),
  enter: {
    opacity: 1,
    y: 0,
    transition: { duration: duration.entrance, ease: easing },
  },
} satisfies Variants

export const stagger = {
  enter: (step: number) => ({ transition: { staggerChildren: step } }),
} satisfies Variants

export const scaleIn = {
  rest: { opacity: 0, scale: 0.97, y: 8 },
  enter: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { duration: duration.deliberate, ease: easing },
  },
} satisfies Variants
