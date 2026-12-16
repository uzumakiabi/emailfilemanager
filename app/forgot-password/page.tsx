import type { Metadata } from 'next'
import ForgotPasswordForm from './forgot-password-form'
import Link from 'next/link'
import { BrandMark, BRAND_NAME } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'
import { getLocale } from '@/lib/i18n/server'
import { getDictionary } from '@/lib/i18n'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Forgot password — Prati Plati',
}

export default function ForgotPasswordPage() {
  const locale = getLocale()
  const dict = getDictionary(locale)

  return (
    <main className="relative min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-indigo-50 via-white to-blue-50 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 px-4">
      <div className="absolute top-4 right-4 flex items-center gap-2">
        <LanguageSwitcher locale={locale} label={dict.common.language} />
        <ThemeToggle />
      </div>
      <div className="w-full max-w-[420px]">
        <div className="flex flex-col items-center mb-8">
          <div className="flex items-center gap-2 mb-3">
            <BrandMark size="md" />
          </div>
          <h1 className="text-3xl font-display font-bold tracking-tight">{BRAND_NAME}</h1>
          <p className="text-sm text-muted-foreground mt-1">{dict.password.forgotSubtitle}</p>
        </div>
        <ForgotPasswordForm locale={locale} />
        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link href="/terms" className="text-primary font-medium hover:underline">
            {dict.legal.terms}
          </Link>{' '}
          ·{' '}
          <Link href="/privacy" className="text-primary font-medium hover:underline">
            {dict.legal.privacy}
          </Link>
        </p>
      </div>
    </main>
  )
}
