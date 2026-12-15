import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { BrandMark, BRAND_NAME } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'
import {
  LEGAL_LOCALES,
  legalHref,
  legalUi,
  localeLabels,
  localeShort,
  type LegalDoc,
  type LegalLocale,
} from '@/lib/legal/locales'

export function LegalPage({
  locale,
  doc,
  title,
  description,
  updated,
  children,
}: {
  locale: LegalLocale
  doc: LegalDoc
  title: string
  description: string
  updated: string
  children: React.ReactNode
}) {
  const ui = legalUi[locale]

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <header className="sticky top-0 z-40 w-full bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-border">
        <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link
            href="/"
            className="flex items-center gap-2 font-display font-semibold text-base tracking-tight"
          >
            <BrandMark />
            {BRAND_NAME}
          </Link>

          <div className="flex items-center gap-2">
            <nav
              aria-label={ui.language}
              className="flex items-center gap-0.5 rounded-full border border-border bg-background/60 p-0.5"
            >
              {LEGAL_LOCALES.map((l) => {
                const active = l === locale
                return (
                  <Link
                    key={l}
                    href={legalHref(doc, l)}
                    hrefLang={l}
                    aria-current={active ? 'page' : undefined}
                    title={localeLabels[l]}
                    className={cn(
                      'px-2.5 py-1 rounded-full text-xs font-medium transition-colors duration-fast',
                      active
                        ? 'bg-primary text-primary-foreground'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                    )}
                  >
                    {localeShort[l]}
                  </Link>
                )
              })}
            </nav>

            <ThemeToggle />

            <Link
              href="/login"
              className="hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <ArrowLeft className="w-4 h-4" />
              {ui.backToSignIn}
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-3xl px-4 sm:px-6 py-12 sm:py-16">
        <p className="text-xs font-medium uppercase tracking-wider text-primary">{ui.legal}</p>
        <h1 className="mt-2 text-3xl sm:text-4xl font-display font-bold tracking-tight">{title}</h1>
        <p className="mt-3 text-sm text-muted-foreground">{description}</p>
        <p className="mt-1 text-xs text-muted-foreground">
          {ui.updated}: {updated}
        </p>

        <div className="mt-10 space-y-8">{children}</div>

        <footer className="mt-16 pt-6 border-t border-border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-sm text-muted-foreground">
          <span>
            © {new Date().getFullYear()} {BRAND_NAME}
          </span>
          <nav className="flex items-center gap-4">
            <Link href={legalHref('privacy', locale)} className="hover:text-foreground hover:underline">
              {ui.privacy}
            </Link>
            <Link href={legalHref('terms', locale)} className="hover:text-foreground hover:underline">
              {ui.terms}
            </Link>
          </nav>
        </footer>
      </main>
    </div>
  )
}

export function LegalSection({
  title,
  children,
}: {
  title: string
  children: React.ReactNode
}) {
  return (
    <section className="space-y-3">
      <h2 className="text-xl font-display font-semibold tracking-tight">{title}</h2>
      <div className="space-y-3 text-sm leading-relaxed text-muted-foreground [&_a]:text-primary [&_a:hover]:underline [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:list-disc [&_ul]:space-y-1.5 [&_ul]:pl-5">
        {children}
      </div>
    </section>
  )
}
