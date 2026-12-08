import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { BackgroundScrollText } from '@/components/BackgroundScrollText/BackgroundScrollText'
import { motionStyles } from '@/lib/motion'
import { getDictionary, getLocale } from '@/i18n'
import { localeDetails, locales } from '@/i18n/locales'
import { alternateLanguages, siteUrl } from '@/lib/site'
import { leagueGothic, poppins } from '@/styles/fonts'
import '@/styles/globals.css'
import '@/lib/env'

export const dynamicParams = false

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: Pick<LayoutProps<'/[locale]'>, 'params'>): Promise<Metadata> {
  const locale = await getLocale(params)
  const { metadata } = getDictionary(locale)
  const { path, openGraph } = localeDetails[locale]
  const other = locale === 'pt' ? 'en' : 'pt'
  const image = {
    url: `/${locale}/opengraph-image`,
    alt: metadata.imageAlt,
    width: 1200,
    height: 630,
  }

  return {
    metadataBase: siteUrl,
    title: metadata.title,
    description: metadata.description,
    alternates: { canonical: path, languages: alternateLanguages },
    openGraph: {
      type: 'website',
      url: path,
      locale: openGraph,
      alternateLocale: localeDetails[other].openGraph,
      title: metadata.title,
      description: metadata.description,
      images: [image],
    },
    twitter: {
      card: 'summary_large_image',
      title: metadata.title,
      description: metadata.description,
      images: [image],
    },
    manifest: '/manifest.webmanifest',
    icons: { icon: '/favicon.ico' },
  }
}

export default async function RootLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const locale = await getLocale(params)

  return (
    <html
      suppressHydrationWarning
      lang={localeDetails[locale].language}
      className={`${leagueGothic.variable} ${poppins.variable}`}
    >
      <body style={motionStyles}>
        <BackgroundScrollText />
        {children}
      </body>
    </html>
  )
}
