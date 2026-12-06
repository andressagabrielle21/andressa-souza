export const locales = ['pt', 'en'] as const
export type Locale = (typeof locales)[number]

export const localeDetails = {
  pt: { path: '/', language: 'pt-BR', openGraph: 'pt_BR' },
  en: { path: '/en', language: 'en', openGraph: 'en' },
} as const satisfies Record<
  Locale,
  { path: string; language: string; openGraph: string }
>

export const languageCookie = {
  name: 'lang',
  maxAge: 60 * 60 * 24 * 365,
  path: '/',
  sameSite: 'lax',
  httpOnly: true,
} as const

export function isLocale(value: string | undefined): value is Locale {
  return value === 'pt' || value === 'en'
}
