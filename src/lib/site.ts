import { localeDetails } from '@/i18n/locales'

export const siteUrl = new URL('https://andressa-souza.vercel.app')

export const alternateLanguages = {
  'pt-BR': new URL(localeDetails.pt.path, siteUrl).href,
  en: new URL(localeDetails.en.path, siteUrl).href,
  'x-default': new URL(localeDetails.pt.path, siteUrl).href,
}
