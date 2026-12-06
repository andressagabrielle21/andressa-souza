import { notFound } from 'next/navigation'
import { en } from './en'
import { pt } from './pt'
import { isLocale, type Locale } from './locales'

const dictionaries: Record<Locale, typeof pt> = { pt, en }
export type Dictionary = typeof pt

export async function getLocale(params: Promise<{ locale: string }>) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  return locale
}

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale]
}
