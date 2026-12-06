import type { CSSProperties } from 'react'
import type { Variants } from 'framer-motion'

export const duration = {
  quick: 0.15,
  entrance: 0.28,
  deliberate: 0.42,
} as const

export const easing = [0.22, 1, 0.36, 1] as const

export const motionStyles = {
  '--motion-quick': `${duration.quick}s`,
  '--motion-entrance': `${duration.entrance}s`,
  '--motion-ease': `cubic-bezier(${easing.join(', ')})`,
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
