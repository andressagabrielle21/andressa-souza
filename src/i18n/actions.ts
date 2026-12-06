'use server'

import { cookies, headers } from 'next/headers'
import { isLocale, languageCookie, type Locale } from './locales'

export async function saveLanguage(locale: Locale) {
  if (!isLocale(locale)) throw new Error('Invalid locale')

  const [cookieStore, requestHeaders] = await Promise.all([
    cookies(),
    headers(),
  ])
  cookieStore.set({
    ...languageCookie,
    value: locale,
    secure: requestHeaders.get('x-forwarded-proto') === 'https',
  })
}
