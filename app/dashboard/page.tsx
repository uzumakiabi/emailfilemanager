import DashboardClient from './dashboard-client'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { googleConfigured } from '@/lib/google'
import { microsoftConfigured } from '@/lib/microsoft'
import AppShell from '@/components/app-shell'
import { Watermark } from '@/components/watermark'
import { redirect } from 'next/navigation'
import { getLocale } from '@/lib/i18n/server'
import { getAccess } from '@/lib/access'

export const dynamic = 'force-dynamic'

export default async function DashboardPage() {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, onboardingCompletedAt: true },
  })
  if (!me?.onboardingCompletedAt) redirect('/welcome')

  const access = await getAccess(userId)
  if (!access.allowed) redirect('/billing')

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })
  const googleAccount = await prisma.googleAccount.findUnique({ where: { userId } })
  const microsoftAccount = await prisma.microsoftAccount.findUnique({ where: { userId } })

  const locale = getLocale()

  const dailyCap = Math.max(1, settings.dailySendCap ?? 400)
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const usedToday = await prisma.activityLog.count({
    where: { userId, action: 'SEND_FILE', status: 'SUCCESS', createdAt: { gte: since } },
  })

  return (
    <AppShell>
      <div className="relative">
        <Watermark label={me.email} />
        <div className="relative z-10">
          <DashboardClient
            locale={locale}
            access={{ status: access.status, daysLeft: access.daysLeft }}
            initialSettings={{
              recipientEmail: settings.recipientEmail,
              sendDelayMs: settings.sendDelayMs,
              dailySendCap: settings.dailySendCap,
            }}
            initialUsage={{
              cap: dailyCap,
              used: usedToday,
              remaining: Math.max(0, dailyCap - usedToday),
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
        </div>
      </div>
    </AppShell>
  )
}
