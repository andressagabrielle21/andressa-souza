export const social = {
  linkedin: 'https://www.linkedin.com/in/andressa-souza-611857138',
  github: 'https://github.com/andressagabrielle21',
  whatsapp: 'https://wa.me/5583987965009',
  email: 'andressagss21@gmail.com',
} as const

export type SocialChannel = keyof typeof social

export function getSocialLinks({
  whatsappMessage,
  emailSubject,
  emailBody,
}: {
  whatsappMessage: string
  emailSubject: string
  emailBody: string
}) {
  return {
    linkedin: social.linkedin,
    github: social.github,
    whatsapp: `${social.whatsapp}?text=${encodeURIComponent(whatsappMessage)}`,
    email: `mailto:${social.email}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`,
  }
}
