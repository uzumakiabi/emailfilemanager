import Link from 'next/link'
import { BrandMark, BRAND_NAME } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'
import { Button } from '@/components/ui/button'
import { CopyGuard } from '@/components/copy-guard'
import { getDictionary } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n/server'
import { legalHref } from '@/lib/legal/locales'

export function licenceNotice(locale: string): string {
  if (locale === 'mk') return 'Сите права задржани. Забрането е неовластено копирање.'
  if (locale === 'sq') return 'Të gjitha të drejtat e rezervuara. Kopjimi i paautorizuar është i ndaluar.'
  return 'All rights reserved. Unauthorised copying prohibited.'
}

export default function PublicShell({
  children,
  signedIn,
}: {
  children: React.ReactNode
  signedIn: boolean
}) {
  const locale = getLocale()
  const dict = getDictionary(locale)

  return (
    <div className="min-h-screen bg-background">
      <CopyGuard />
      <header className="sticky top-0 z-40 w-full bg-background/80 backdrop-blur-md border-b border-border">
        <div className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Link href={signedIn ? '/dashboard' : '/login'} className="flex items-center gap-2 font-display font-semibold tracking-tight">
            <BrandMark />
            {BRAND_NAME}
          </Link>
          <nav className="hidden sm:flex items-center gap-1">
            <Link
              href="/guide"
              className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              {dict.nav.guide}
            </Link>
            <Link
              href="/contact"
              className="px-3 py-2 rounded-md text-sm font-medium text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              {dict.nav.contact}
            </Link>
          </nav>
          <div className="flex items-center gap-2">
            <LanguageSwitcher locale={locale} label={dict.common.language} />
            <ThemeToggle />
            <Button asChild size="sm">
              <Link href={signedIn ? '/dashboard' : '/login'}>
                {signedIn ? dict.nav.dashboard : dict.login.submit}
              </Link>
            </Button>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 py-10">{children}</main>
      <footer className="mx-auto w-full max-w-[1100px] px-4 sm:px-6 pb-10 pt-4 border-t border-border mt-10 flex flex-col gap-2 text-xs text-muted-foreground">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
          <nav className="flex items-center gap-4">
            <Link href="/guide" className="hover:text-foreground hover:underline">{dict.nav.guide}</Link>
            <Link href="/contact" className="hover:text-foreground hover:underline">{dict.nav.contact}</Link>
            <Link href={legalHref('privacy', locale)} className="hover:text-foreground hover:underline">
              {dict.legal.privacy}
            </Link>
            <Link href={legalHref('terms', locale)} className="hover:text-foreground hover:underline">
              {dict.legal.terms}
            </Link>
          </nav>
        </div>
        <p className="text-[11px] leading-relaxed">{licenceNotice(locale)}</p>
      </footer>
    </div>
  )
}
