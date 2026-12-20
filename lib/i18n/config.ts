import { en, type Dict } from './en'
import { mk } from './mk'
import { sq } from './sq'

export const LOCALES = ['en', 'mk', 'sq'] as const
export type Locale = (typeof LOCALES)[number]

export const LOCALE_COOKIE = 'pp_locale'
export const DEFAULT_LOCALE: Locale = 'mk'

export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALES as readonly string[]).includes(value)
}

export function getDictionary(locale: Locale): Dict {
  if (locale === 'mk') return mk
  if (locale === 'sq') return sq
  return en
}

export const localeLabels: Record<Locale, string> = {
  en: 'English',
  mk: 'Македонски',
  sq: 'Shqip',
}

export const localeShort: Record<Locale, string> = {
  en: 'EN',
  mk: 'MK',
  sq: 'SQ',
}

export type { Dict }
