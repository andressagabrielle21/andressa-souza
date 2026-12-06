import type { SocialChannel } from '@/content/social'

const paths: Record<SocialChannel, string> = {
  linkedin:
    'M8 10v7m0-10v.01M12 17v-7m0 3a2.5 2.5 0 0 1 5 0v4M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
  github:
    'M9 20a8.5 8.5 0 1 1 6 0v-3a2.5 2.5 0 0 0-.7-1.8c2.2-.3 3.7-1.2 3.7-3.7 0-1-.4-1.8-1-2.5.2-.7.2-1.6-.2-2.5 0 0-.9-.2-2.7 1a9 9 0 0 0-4.2 0c-1.8-1.2-2.7-1-2.7-1C6.8 7.4 6.8 8.3 7 9c-.6.7-1 1.5-1 2.5 0 2.5 1.5 3.4 3.7 3.7a2.5 2.5 0 0 0-.7 1.8v3Zm0-2c-1.7.5-2.5-.5-3-1.4',
  whatsapp:
    'M3 21l1.4-4.8A9 9 0 1 1 8 19.7L3 21Zm6.2-13.5c-.6 0-1.2.7-1.2 1.6 0 2.4 3.1 5.9 6 6.2.9.1 1.8-.4 2-1.2l.1-.6-2.3-1.2-.9 1c-1.2-.6-2.2-1.6-2.7-2.7l.8-.9-.9-2.2h-.9Z',
  email:
    'M4 5h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2Zm-1 2 9 6 9-6',
}

export function SocialIcon({ channel }: { channel: SocialChannel }) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        d={paths[channel]}
        fill="none"
        stroke="currentColor"
        strokeWidth="1.65"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
