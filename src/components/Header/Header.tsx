'use client'

import { useEffect, useState } from 'react'
import type { Dictionary } from '@/i18n'
import type { Locale } from '@/i18n/locales'
import { LanguageSwitch } from './LanguageSwitch'

type Section = 'home' | keyof Dictionary['sections']
const sectionIds = [
  'home',
  'about',
  'projects',
  'contact',
] as const satisfies readonly Section[]

export function Header({
  locale,
  dictionary,
}: {
  locale: Locale
  dictionary: Pick<Dictionary, 'sections' | 'navigation' | 'languageSwitch'>
}) {
  const [active, setActive] = useState<Section>('home')
  const [scrolledDown, setScrolledDown] = useState(false)
  const { sections, navigation, languageSwitch } = dictionary

  useEffect(() => {
    const position = () =>
      Math.max(
        0,
        Math.min(
          window.scrollY,
          document.documentElement.scrollHeight - window.innerHeight,
        ),
      )
    let lastY = position()
    let followingAnchor = Boolean(window.location.hash)

    function followAnchor() {
      followingAnchor = Boolean(window.location.hash)
      setScrolledDown(false)
    }

    function finishScroll() {
      followingAnchor = false
    }

    function updateVisibility() {
      const y = position()
      const target = document.getElementById(window.location.hash.slice(1))
      const atAnchor =
        target &&
        Math.abs(
          target.getBoundingClientRect().top -
            parseFloat(getComputedStyle(target).scrollMarginTop || '0'),
        ) < 8
      if (atAnchor) followingAnchor = false
      if (y <= 12 || atAnchor || followingAnchor) {
        setScrolledDown(false)
      } else if (Math.abs(y - lastY) >= 6) {
        setScrolledDown(y > lastY)
      } else {
        return
      }
      lastY = y
    }

    window.addEventListener('scroll', updateVisibility, { passive: true })
    window.addEventListener('scrollend', finishScroll)
    window.addEventListener('hashchange', followAnchor)
    updateVisibility()
    return () => {
      window.removeEventListener('scroll', updateVisibility)
      window.removeEventListener('scrollend', finishScroll)
      window.removeEventListener('hashchange', followAnchor)
    }
  }, [])

  useEffect(() => {
    const targets = sectionIds.flatMap((id) => {
      const element = document.getElementById(id)
      return element ? [element] : []
    })
    let observer: IntersectionObserver
    function observe() {
      observer?.disconnect()
      const height = window.innerHeight
      observer = new IntersectionObserver(
        (entries) => {
          const visible = entries.find(({ isIntersecting }) => isIntersecting)
          if (visible) setActive(visible.target.id as Section)
        },
        {
          rootMargin: `-${Math.round(height * 0.3)}px 0px -${Math.round(height * 0.65)}px`,
        },
      )
      targets.forEach((target) => observer.observe(target))
    }
    observe()
    window.addEventListener('resize', observe)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observe)
    }
  }, [])

  function links() {
    return sectionIds.map((id) => (
      <a
        key={id}
        href={`#${id}`}
        aria-current={active === id ? 'location' : undefined}
      >
        {id === 'home' ? navigation.home : sections[id]}
      </a>
    ))
  }

  return (
    <>
      <a className="skip-link" href="#main-content">
        {navigation.skip}
      </a>
      <header
        className="site-header"
        data-retracted={scrolledDown || undefined}
      >
        <div className="header-bar">
          <nav className="desktop-nav" aria-label={navigation.label}>
            {links()}
          </nav>
          <LanguageSwitch locale={locale} labels={languageSwitch} />
        </div>
      </header>
    </>
  )
}
