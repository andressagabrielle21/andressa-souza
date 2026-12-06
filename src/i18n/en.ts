import type { pt } from './pt'

export const en = {
  person: { name: 'Andressa Souza', jobTitle: 'Software engineer' },
  metadata: {
    title: 'Andressa Souza | Portfolio',
    description: 'Portfolio of Andressa Souza, software engineer.',
    imageAlt: 'Andressa Souza, software engineer',
  },
  languageSwitch: {
    label: 'Mudar idioma / Change language',
    pt: 'pt',
    en: 'en',
  },
  sections: {
    about: 'about me',
    projects: 'projects',
    contact: 'contact',
  },
  hero: {
    role: 'software engineer.',
    portraitAlt: 'Portrait of Andressa Souza',
  },
  about: {
    description:
      "I'm a software engineer, and I believe great solutions start with great conversations. Truly understanding the client — their context, pain points and goals — is what lets me deliver work that actually makes sense for them.",
  },
  navigation: {
    home: 'home',
    label: 'Main navigation',
    openMenu: 'Open menu',
    closeMenu: 'Close',
    skip: 'Skip to content',
  },
  contact: {
    heading: 'keep in touch',
    credit: 'by andressa souza',
    emailTooltip: 'mail:',
    whatsappMessage:
      'Hi Andressa! I saw your portfolio and would like to chat.',
    emailSubject: 'Contact via portfolio',
    emailBody: 'Hi Andressa!\n\nI saw your portfolio and would like to chat.',
    links: {
      linkedin: 'LinkedIn — opens in a new tab',
      github: 'GitHub — opens in a new tab',
      whatsapp: 'WhatsApp — opens in a new tab',
      email: 'Send an email',
    },
  },
  projects: {
    carouselLabel: 'Featured projects',
    carousel: 'carousel',
    slide: 'slide',
    position: '{index} of {total}',
    previous: 'Previous projects',
    next: 'Next projects',
    loading: 'Loading projects',
    error: 'Projects could not be refreshed. Showing a saved selection.',
    empty: 'No public projects found.',
    all: 'View all projects on GitHub',
    featured: 'Featured',
    noDescription: 'No description.',
    stars: 'GitHub stars: {count}',
    code: 'Code',
    demo: 'Demo',
    newTab: '(opens in a new tab)',
  },
} satisfies typeof pt
