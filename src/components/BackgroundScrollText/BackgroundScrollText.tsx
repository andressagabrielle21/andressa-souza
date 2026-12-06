import { backgroundText } from '@/content/bgText'

export function BackgroundScrollText() {
  return (
    <div className="background-scroll" aria-hidden="true">
      <div className="background-scroll-text">
        <span>{backgroundText}</span>
        <span>{backgroundText}</span>
      </div>
    </div>
  )
}
