import type { MetadataRoute } from 'next'
import { alternateLanguages, siteUrl } from '@/lib/site'
import { localeDetails, locales } from '@/i18n/locales'

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.map((locale) => ({
    url: new URL(localeDetails[locale].path, siteUrl).href,
    alternates: { languages: alternateLanguages },
  }))
}
