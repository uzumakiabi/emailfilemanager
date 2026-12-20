import AppHeader from '@/components/app-header'
import Link from 'next/link'
import { BRAND_NAME } from '@/components/brand'
import { getCurrentUserId } from '@/lib/session-helpers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'
import { getDictionary } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n/server'
import { legalHref } from '@/lib/legal/locales'
import { licenceNotice } from '@/components/public-shell'

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, name: true, isAdmin: true },
  })
  const locale = getLocale()
  const dict = getDictionary(locale)
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <AppHeader
        userEmail={user?.email ?? ''}
        userName={user?.name ?? null}
        locale={locale}
        isAdmin={Boolean(user?.isAdmin)}
      />
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-8">
        {children}
      </div>
      <footer className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 pb-8 flex flex-col gap-2 text-xs text-muted-foreground">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
          <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
          <nav className="flex flex-wrap items-center gap-4">
            <Link href="/guide" className="hover:text-foreground hover:underline">
              {dict.nav.guide}
            </Link>
            <Link href="/contact" className="hover:text-foreground hover:underline">
              {dict.nav.contact}
            </Link>
            <Link href="/billing" className="hover:text-foreground hover:underline">
              {dict.nav.billing}
            </Link>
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
