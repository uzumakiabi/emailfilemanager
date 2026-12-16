'use client'

import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { useTransition } from 'react'
import { cn } from '@/lib/utils'
import {
  LOCALES,
  LOCALE_COOKIE,
  localeLabels,
  localeShort,
  type Locale,
} from '@/lib/i18n'

function setLocaleCookie(locale: Locale) {
  document.cookie = `${LOCALE_COOKIE}=${locale}; path=/; max-age=31536000; samesite=lax`
}

const pill =
  'px-2.5 py-1 rounded-full text-xs font-medium transition-colors duration-fast'
const activePill = 'bg-primary text-primary-foreground'
const idlePill = 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'

export function LanguageSwitcher({
  locale,
  label,
  links,
}: {
  locale: Locale
  label: string
  links?: Partial<Record<Locale, string>>
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()

  const choose = (next: Locale) => {
    if (next === locale) return
    setLocaleCookie(next)
    startTransition(() => router.refresh())
  }

  return (
    <nav
      aria-label={label}
      className={cn(
        'flex items-center gap-0.5 rounded-full border border-border bg-background/60 p-0.5',
        pending && 'opacity-70',
      )}
    >
      {LOCALES.map((l) => {
        const active = l === locale
        const href = links?.[l]
        if (href) {
          return (
            <Link
              key={l}
              href={href}
              hrefLang={l}
              title={localeLabels[l]}
              aria-current={active ? 'page' : undefined}
              onClick={() => setLocaleCookie(l)}
              className={cn(pill, active ? activePill : idlePill)}
            >
              {localeShort[l]}
            </Link>
          )
        }
        return (
          <button
            key={l}
            type="button"
            lang={l}
            title={localeLabels[l]}
            aria-current={active ? 'page' : undefined}
            onClick={() => choose(l)}
            className={cn(pill, active ? activePill : idlePill)}
          >
            {localeShort[l]}
          </button>
        )
      })}
    </nav>
  )
}
