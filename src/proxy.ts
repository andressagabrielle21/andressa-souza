import { NextResponse, type NextRequest } from 'next/server'
import { randomBytes } from 'node:crypto'
import { isLocale, languageCookie, type Locale } from '@/i18n/locales'
import { contentSecurityPolicy } from '@/lib/security'

function detectLocale(request: NextRequest): Locale {
  const [language] = (request.headers.get('accept-language') ?? '').split(
    /[,;]/,
  )
  return /^en(?:-|$)/i.test(language.trim()) ? 'en' : 'pt'
}

export function proxy(request: NextRequest) {
  const url = request.nextUrl.clone()
  const preference = request.cookies.get(languageCookie.name)?.value
  const nonce = randomBytes(16).toString('base64')
  const policy = contentSecurityPolicy(
    nonce,
    process.env.NODE_ENV === 'development',
  )
  const requestHeaders = new Headers(request.headers)
  requestHeaders.set('x-nonce', nonce)
  requestHeaders.set('Content-Security-Policy', policy)

  function secureResponse(response: NextResponse) {
    response.headers.set('Content-Security-Policy', policy)
    response.headers.set('Cache-Control', 'private, no-store')
    return response
  }

  if (url.pathname === '/pt') {
    url.pathname = '/'
    const response = NextResponse.redirect(url)
    response.cookies.set({
      ...languageCookie,
      value: 'pt',
      secure: url.protocol === 'https:',
    })
    return secureResponse(response)
  }

  const isEnglishRoute = url.pathname === '/en'
  const hasPreference = isLocale(preference)

  const locale = hasPreference
    ? preference
    : isEnglishRoute
      ? 'en'
      : detectLocale(request)
  const redirectToEnglish = !isEnglishRoute && locale === 'en'
  if (redirectToEnglish) url.pathname = '/en'
  const response = redirectToEnglish
    ? NextResponse.redirect(url)
    : NextResponse.next({ request: { headers: requestHeaders } })

  if (!hasPreference) {
    response.cookies.set({
      ...languageCookie,
      value: locale,
      secure: url.protocol === 'https:',
    })
  }

  return secureResponse(response)
}

export const config = { matcher: ['/', '/en', '/pt'] }
