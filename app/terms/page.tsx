import type { Metadata } from 'next'
import { LegalPage, LegalSection } from '@/components/legal-page'
import { termsContent } from '@/lib/legal/terms-content'

const content = termsContent.en

export const metadata: Metadata = {
  title: `${content.title} — Prati Plati`,
  description: content.description,
  alternates: {
    canonical: '/terms',
    languages: {
      en: '/terms',
      mk: '/terms/mk',
      sq: '/terms/sq',
    },
  },
}

export default function TermsPage() {
  return (
    <LegalPage
      locale="en"
      doc="terms"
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
