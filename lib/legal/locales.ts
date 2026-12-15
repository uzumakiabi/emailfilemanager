export const CONTACT_EMAIL = 'antonioatanasov.developer@gmail.com'

export const LEGAL_LOCALES = ['en', 'mk', 'sq'] as const
export type LegalLocale = (typeof LEGAL_LOCALES)[number]

export type LegalDoc = 'privacy' | 'terms'

export const localeLabels: Record<LegalLocale, string> = {
  en: 'English',
  mk: 'Македонски',
  sq: 'Shqip',
}

export const localeShort: Record<LegalLocale, string> = {
  en: 'EN',
  mk: 'MK',
  sq: 'SQ',
}

export function isLegalLocale(value: string): value is LegalLocale {
  return (LEGAL_LOCALES as readonly string[]).includes(value)
}

export function legalHref(doc: LegalDoc, locale: LegalLocale): string {
  return locale === 'en' ? `/${doc}` : `/${doc}/${locale}`
}

export const legalUi: Record<
  LegalLocale,
  {
    legal: string
    backToSignIn: string
    privacy: string
    terms: string
    language: string
    theme: string
    updated: string
    brand: string
  }
> = {
  en: {
    legal: 'Legal',
    backToSignIn: 'Back to sign in',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
    language: 'Language',
    theme: 'Toggle theme',
    updated: 'Last updated',
    brand: 'Prati Plati',
  },
  mk: {
    legal: 'Правно',
    backToSignIn: 'Назад кон најава',
    privacy: 'Политика за приватност',
    terms: 'Услови за користење',
    language: 'Јазик',
    theme: 'Смени тема',
    updated: 'Последно ажурирање',
    brand: 'Prati Plati',
  },
  sq: {
    legal: 'Ligjore',
    backToSignIn: 'Kthehu te hyrja',
    privacy: 'Politika e privatësisë',
    terms: 'Kushtet e shërbimit',
    language: 'Gjuha',
    theme: 'Ndrysho temën',
    updated: 'Përditësuar së fundmi',
    brand: 'Prati Plati',
  },
}
