import { redirect } from 'next/navigation'
import AppShell from '@/components/app-shell'
import WelcomeWizard from './welcome-wizard'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { getLocale } from '@/lib/i18n/server'
import { getAccess } from '@/lib/access'
import { googleConfigured } from '@/lib/google'
import { microsoftConfigured } from '@/lib/microsoft'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Добредојдовте · Prati Plati',
}

export default async function WelcomePage() {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const [settings, googleAccount, microsoftAccount, access] = await Promise.all([
    prisma.settings.findUnique({ where: { userId } }),
    prisma.googleAccount.findUnique({ where: { userId } }),
    prisma.microsoftAccount.findUnique({ where: { userId } }),
    getAccess(userId),
  ])

  const locale = getLocale()

  return (
    <AppShell>
      <WelcomeWizard
        locale={locale}
        initialRecipient={settings?.recipientEmail ?? 'celaplata@ujp.gov.mk'}
        trialDays={access.status === 'active' ? access.daysLeft : access.daysLeft}
        google={{
          configured: googleConfigured(),
          connected: Boolean(googleAccount?.refreshToken),
          email: googleAccount?.googleEmail ?? null,
        }}
        microsoft={{
          configured: microsoftConfigured(),
          connected: Boolean(microsoftAccount?.refreshToken),
          email: microsoftAccount?.msEmail ?? null,
        }}
      />
    </AppShell>
  )
}
