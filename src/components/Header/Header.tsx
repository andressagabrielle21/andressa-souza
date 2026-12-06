'use client'

import { useEffect, useRef, useState } from 'react'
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
  dictionary: Pick<
    Dictionary,
    'person' | 'sections' | 'navigation' | 'languageSwitch'
  >
}) {
  const [active, setActive] = useState<Section>('home')
  const [menuOpen, setMenuOpen] = useState(false)
  const dialog = useRef<HTMLDialogElement>(null)
  const menuTrigger = useRef<HTMLButtonElement>(null)
  const { person, sections, navigation, languageSwitch } = dictionary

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
    const desktop = window.matchMedia('(min-width: 48rem)')
    function closeOnDesktop() {
      if (desktop.matches && dialog.current?.open) dialog.current.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => {
      observer.disconnect()
      window.removeEventListener('resize', observe)
      desktop.removeEventListener('change', closeOnDesktop)
    }
  }, [])

  function openMenu() {
    if (!dialog.current) return
    dialog.current.returnValue = ''
    dialog.current.showModal()
    setMenuOpen(true)
  }

  function chooseSection(id: Section) {
    dialog.current?.close('section')
    requestAnimationFrame(() =>
      document.getElementById(id)?.focus({ preventScroll: true }),
    )
  }

  function links(inMenu = false) {
    return sectionIds.map((id) => (
      <a
        key={id}
        href={`#${id}`}
        aria-current={active === id ? 'location' : undefined}
        onClick={inMenu ? () => chooseSection(id) : undefined}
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
      <header className="site-header">
        <div className="header-bar">
          <a className="header-brand" href="#home">
            {person.name}
          </a>
          <nav className="desktop-nav" aria-label={navigation.label}>
            {links()}
          </nav>
          <LanguageSwitch locale={locale} labels={languageSwitch} />
          <button
            className="mobile-menu-button"
            ref={menuTrigger}
            type="button"
            aria-controls="mobile-menu"
            aria-expanded={menuOpen}
            aria-haspopup="dialog"
            onClick={openMenu}
          >
            <span aria-hidden="true" className="menu-lines" />
            <span className="sr-only">{navigation.openMenu}</span>
          </button>
        </div>
        <dialog
          ref={dialog}
          id="mobile-menu"
          className="mobile-menu"
          aria-labelledby="mobile-menu-title"
          onClose={() => {
            setMenuOpen(false)
            if (dialog.current?.returnValue !== 'section')
              menuTrigger.current?.focus()
          }}
        >
          <div className="menu-heading">
            <h2 id="mobile-menu-title">{navigation.label}</h2>
            <button
              type="button"
              className="menu-close"
              onClick={() => dialog.current?.close()}
            >
              {navigation.closeMenu}
            </button>
          </div>
          <nav aria-labelledby="mobile-menu-title">{links(true)}</nav>
        </dialog>
      </header>
    </>
  )
}
