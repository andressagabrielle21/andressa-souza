import { Poppins } from 'next/font/google'
import localFont from 'next/font/local'

export const leagueGothic = localFont({
  src: '../../public/fonts/league-gothic-italic.woff2',
  style: 'italic',
  weight: '400',
  display: 'swap',
  preload: false,
  variable: '--font-bg',
})

export const poppins = Poppins({
  subsets: ['latin'],
  weight: ['400', '700'],
  display: 'swap',
  variable: '--font-body',
})
