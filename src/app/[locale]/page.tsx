import { Header } from '@/components/Header/Header'
import { headers } from 'next/headers'
import { Hero } from '@/components/sections/Hero'
import { About } from '@/components/sections/About'
import { Projects } from '@/components/sections/Projects'
import { Contact } from '@/components/sections/Contact'
import { getDictionary, getLocale } from '@/i18n'
import { localeDetails } from '@/i18n/locales'
import { siteUrl } from '@/lib/site'
import { homeIntro } from '@/lib/motion'

const prepareHomeIntro = `
  if (!location.hash && !scrollY && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    document.documentElement.dataset.homeIntro = 'center';
    setTimeout(() => delete document.documentElement.dataset.homeIntro, ${homeIntro.fallback});
  }
`

export default async function Page({ params }: PageProps<'/[locale]'>) {
  const nonce = (await headers()).get('x-nonce') ?? undefined
  const locale = await getLocale(params)
  const dictionary = getDictionary(locale)
  const { person, hero, about, sections, contact, languageSwitch, navigation } =
    dictionary
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: person.name,
    jobTitle: person.jobTitle,
    url: new URL(localeDetails[locale].path, siteUrl).href,
  }

  return (
    <>
      <script nonce={nonce}>{prepareHomeIntro}</script>
      <script type="application/ld+json" nonce={nonce}>
        {JSON.stringify(structuredData).replaceAll('<', '\\u003c')}
      </script>
      <Header
        locale={locale}
        dictionary={{ sections, languageSwitch, navigation }}
      />
      <main id="main-content" tabIndex={-1}>
        <Hero person={person} hero={hero} />
        <About heading={sections.about} description={about.description} />
        <Projects heading={sections.projects} labels={dictionary.projects} />
        <Contact copy={contact} />
      </main>
    </>
  )
}
