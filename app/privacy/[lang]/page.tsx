import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { LegalPage, LegalSection } from '@/components/legal-page'
import { privacyContent } from '@/lib/legal/privacy-content'
import { LEGAL_LOCALES, isLegalLocale, legalHref, type LegalLocale } from '@/lib/legal/locales'

export const dynamicParams = false

export function generateStaticParams() {
  return LEGAL_LOCALES.filter((l) => l !== 'en').map((lang) => ({ lang }))
}

export function generateMetadata({ params }: { params: { lang: string } }): Metadata {
  if (!isLegalLocale(params.lang) || params.lang === 'en') return {}
  const content = privacyContent[params.lang]
  return {
    title: `${content.title} — Prati Plati`,
    description: content.description,
    alternates: {
      canonical: legalHref('privacy', params.lang),
      languages: {
        en: '/privacy',
        mk: '/privacy/mk',
        sq: '/privacy/sq',
      },
    },
  }
}

export default function PrivacyLocalePage({ params }: { params: { lang: string } }) {
  if (!isLegalLocale(params.lang) || params.lang === 'en') notFound()
  const locale = params.lang as LegalLocale
  const content = privacyContent[locale]

  return (
    <LegalPage
      locale={locale}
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
