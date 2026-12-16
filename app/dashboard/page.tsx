import DashboardClient from './dashboard-client'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { googleConfigured } from '@/lib/google'
import { microsoftConfigured } from '@/lib/microsoft'
import AppShell from '@/components/app-shell'
import { redirect } from 'next/navigation'
import { getLocale } from '@/lib/i18n/server'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })
  const googleAccount = await prisma.googleAccount.findUnique({ where: { userId } })
  const microsoftAccount = await prisma.microsoftAccount.findUnique({ where: { userId } })

  const locale = getLocale()

  return (
    <AppShell>
      <DashboardClient
        locale={locale}
        initialSettings={{
          recipientEmail: settings.recipientEmail,
          sendDelayMs: settings.sendDelayMs,
          dailySendCap: settings.dailySendCap,
        }}
        googleStatus={{
          configured: googleConfigured(),
          connected: Boolean(googleAccount?.refreshToken),
          googleEmail: googleAccount?.googleEmail ?? null,
          needsReconnect: Boolean(googleAccount?.needsReconnect),
        }}
        microsoftStatus={{
          configured: microsoftConfigured(),
          connected: Boolean(microsoftAccount?.refreshToken),
          msEmail: microsoftAccount?.msEmail ?? null,
          needsReconnect: Boolean(microsoftAccount?.needsReconnect),
        }}
      />
    </AppShell>
  )
}
