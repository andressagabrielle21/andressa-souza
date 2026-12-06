import { ImageResponse } from 'next/og'
import { getDictionary } from '@/i18n'
import type { Locale } from '@/i18n/locales'

export const size = { width: 1200, height: 630 }
export function renderOpenGraphImage(locale: Locale) {
  const { person } = getDictionary(locale)

  return new ImageResponse(
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        padding: 80,
        width: '100%',
        height: '100%',
        background: '#ffffe1',
        color: '#5125c9',
        fontSize: 54,
      }}
    >
      <strong style={{ fontSize: 96 }}>{person.name}</strong>
      <div>{person.jobTitle}</div>
    </div>,
    size,
  )
}
