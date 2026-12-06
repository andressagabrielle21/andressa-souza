import { ServerImage } from '@/components/ServerImage'
import type { Dictionary } from '@/i18n'
import portrait from '@/assets/images/portrait.webp'
import { AboutReveal } from './AboutReveal'

export function About({
  heading,
  description,
}: {
  heading: Dictionary['sections']['about']
  description: string
}) {
  return (
    <section
      id="about"
      className="portfolio-section about"
      aria-labelledby="about-heading"
      tabIndex={-1}
    >
      <div className="about-art" aria-hidden="true">
        <span />
        <span />
        <ServerImage
          src={portrait}
          alt=""
          width={400}
          height={400}
          sizes="(min-width: 768px) 400px, 57vw"
          className="about-portrait"
        />
      </div>
      <div className="about-copy">
        <h2 id="about-heading" className="section-title">
          {heading}
        </h2>
        <AboutReveal description={description} />
      </div>
    </section>
  )
}
