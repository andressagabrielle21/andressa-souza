'use client'

import { useRouter } from 'next/navigation'
import { useOptimistic, useTransition } from 'react'
import type { Dictionary } from '@/i18n'
import { saveLanguage } from '@/i18n/actions'
import { localeDetails, type Locale } from '@/i18n/locales'
import { duration } from '@/lib/motion'

export function LanguageSwitch({
  locale,
  labels,
}: {
  locale: Locale
  labels: Dictionary['languageSwitch']
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [visibleLocale, setVisibleLocale] = useOptimistic(locale)
  const isEnglish = locale === 'en'

  function changeLanguage() {
    const target = isEnglish ? 'pt' : 'en'
    const href =
      localeDetails[target].path + window.location.search + window.location.hash

    startTransition(async () => {
      setVisibleLocale(target)
      const moveThumb = window.matchMedia(
        '(prefers-reduced-motion: no-preference)',
      ).matches
      await Promise.all([
        saveLanguage(target),
        moveThumb &&
          new Promise<void>((resolve) =>
            window.setTimeout(resolve, duration.quick * 1000),
          ),
      ])
      router.push(href, { scroll: false })
    })
  }

  return (
    <button
      type="button"
      role="switch"
      aria-label={labels.label}
      aria-checked={isEnglish}
      disabled={pending}
      onClick={changeLanguage}
      className="language-switch"
      data-locale={visibleLocale}
    >
      <span aria-hidden="true" className="language-switch-track">
        <span className="language-switch-pt" lang={localeDetails.pt.language}>
          {labels.pt}
        </span>
        <span className="language-switch-en" lang={localeDetails.en.language}>
          {labels.en}
        </span>
        <span className="language-switch-thumb" />
      </span>
    </button>
  )
}
