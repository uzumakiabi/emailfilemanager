import type { Metadata } from 'next'
import Link from 'next/link'
import ResetPasswordForm from './reset-password-form'
import { BrandMark, BRAND_NAME } from '@/components/brand'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'
import { getLocale } from '@/lib/i18n/server'
import { getDictionary } from '@/lib/i18n'
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Reset password — Prati Plati',
}

export default function ResetPasswordPage({
  searchParams,
}: {
  searchParams: { token?: string }
}) {
  const locale = getLocale()
  const dict = getDictionary(locale)
  const token = typeof searchParams?.token === 'string' ? searchParams.token : ''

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
          <p className="text-sm text-muted-foreground mt-1">{dict.password.resetSubtitle}</p>
        </div>

        {token ? (
          <ResetPasswordForm locale={locale} token={token} />
        ) : (
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="text-xl">{dict.password.resetCardTitle}</CardTitle>
              <CardDescription>{dict.password.missingToken}</CardDescription>
            </CardHeader>
            <div className="px-6 pb-6">
              <Button asChild variant="outline" className="w-full">
                <Link href="/forgot-password">{dict.password.forgotTitle}</Link>
              </Button>
            </div>
          </Card>
        )}

        <p className="mt-6 text-center text-xs text-muted-foreground">
          <Link href="/login" className="text-primary font-medium hover:underline">
            {dict.password.backToLogin}
          </Link>
        </p>
      </div>
    </main>
  )
}
