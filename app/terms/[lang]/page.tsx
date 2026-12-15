import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage, LegalSection } from '@/components/legal-page'
import { termsContent } from '@/lib/legal/terms-content'
import { LEGAL_LOCALES, isLegalLocale, legalHref, type LegalLocale } from '@/lib/legal/locales'

export const dynamicParams = false

export function generateStaticParams() {
  return LEGAL_LOCALES.filter((l) => l !== 'en').map((lang) => ({ lang }))
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLegalLocale(params.lang) || params.lang === 'en') return {}
  const content = termsContent[params.lang]
  return {
    title: `${content.title} — Prati Plati`,
    description: content.description,
    alternates: {
      canonical: legalHref('terms', params.lang),
      languages: {
        en: '/terms',
        mk: '/terms/mk',
        sq: '/terms/sq',
      },
    },
  }
}

export default function TermsLocalePage({ params }: { params: { lang: string } }) {
  if (!isLegalLocale(params.lang) || params.lang === 'en') notFound()
  const locale = params.lang as LegalLocale
  const content = termsContent[locale]

  return (
    <LegalPage
      locale={locale}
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
