import type { MetadataRoute } from 'next'
import { pt } from '@/i18n/pt'
import { localeDetails } from '@/i18n/locales'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: pt.metadata.title,
    short_name: pt.person.name,
    description: pt.metadata.description,
    lang: localeDetails.pt.language,
    start_url: localeDetails.pt.path,
    display: 'standalone',
    icons: [{ src: '/favicon.ico', sizes: 'any', type: 'image/x-icon' }],
  }
}
