import { SocialIcon } from '@/components/SocialIcons/SocialIcon'
import { ServerImage } from '@/components/ServerImage'
import contactWave from '@/assets/images/contact-wave.png'
import { getSocialLinks, social, type SocialChannel } from '@/content/social'
import type { Dictionary } from '@/i18n'

const channels = Object.keys(social) as SocialChannel[]
const copyright = '© 2026'

export function Contact({ copy }: { copy: Dictionary['contact'] }) {
  const links = getSocialLinks(copy)
  return (
    <section
      id="contact"
      className="portfolio-section contact"
      aria-labelledby="contact-heading"
      tabIndex={-1}
    >
      <h2 id="contact-heading" className="section-title">
        {copy.heading}
      </h2>
      <div className="contact-links">
        {channels.map((channel) => (
          <div className="contact-method" key={channel}>
            <a
              className="contact-link"
              data-social={channel}
              href={links[channel]}
              aria-label={copy.links[channel]}
              {...(channel === 'email'
                ? { 'aria-describedby': 'contact-email-address' }
                : { target: '_blank', rel: 'noopener noreferrer' })}
            >
              <SocialIcon channel={channel} />
            </a>
            {channel === 'email' && (
              <div className="contact-tooltip">
                <span role="tooltip" id="contact-email-address">
                  {copy.emailTooltip} {social.email}
                </span>
              </div>
            )}
          </div>
        ))}
      </div>
      <ServerImage
        className="contact-illustration"
        src={contactWave}
        alt=""
        sizes="(min-width: 820px) 352px, 43vw"
      />
      <footer className="contact-credit">
        {copy.credit} <strong>{copyright}</strong>
      </footer>
    </section>
  )
}
