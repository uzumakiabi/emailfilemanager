import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal-page'
import { privacyContent } from '@/lib/legal/privacy-content'

const content = privacyContent.en

export const metadata: Metadata = {
  title: `${content.title} — Prati Plati`,
  description: content.description,
  alternates: {
    canonical: '/privacy',
    languages: {
      en: '/privacy',
      mk: '/privacy/mk',
      sq: '/privacy/sq',
    },
  },
}

export default function PrivacyPage() {
  return (
    <LegalPage
      locale="en"
      doc="privacy"
      title={content.title}
      description={content.description}
      updated={content.updated}
    >
      {content.sections.map((section) => (
        <LegalSection key={section.title} title={section.title}>
          {section.body}
        </LegalSection>
      ))}
    </LegalPage>
  )
}
