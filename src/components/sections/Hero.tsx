import { ServerImage } from '@/components/ServerImage'
import type { Dictionary } from '@/i18n'
import emblem from '@/assets/images/hero-emblem.png'
import logo from '@/assets/images/hero-logo.png'
import portrait from '@/assets/images/portrait.webp'
import { HeroMotion } from './HeroMotion'

export function Hero({ person, hero }: Pick<Dictionary, 'person' | 'hero'>) {
  return (
    <HeroMotion
      emblem={
        <ServerImage
          className="hero-emblem"
          src={emblem}
          alt=""
          sizes="(min-width: 1400px) 70px, (min-width: 720px) 5vw, 36px"
          loading="eager"
        />
      }
      name={
        <h1 id="home-heading" className="hero-name">
          {person.name}
        </h1>
      }
      role={<p className="hero-role">{hero.role}</p>}
      mark={
        <ServerImage
          className="hero-mark"
          src={logo}
          alt=""
          width={378}
          height={378}
          sizes="(min-width: 768px) 378px, 72vw"
          loading="eager"
          fetchPriority="high"
        />
      }
      portrait={
        <ServerImage
          className="hero-portrait"
          src={portrait}
          alt={hero.portraitAlt}
          width={400}
          height={400}
          sizes="(min-width: 768px) 128px, 88px"
          preload
          loading="eager"
        />
      }
    />
  )
}
