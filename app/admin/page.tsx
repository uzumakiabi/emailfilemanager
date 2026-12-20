import { redirect } from 'next/navigation'
import AppShell from '@/components/app-shell'
import AdminClient from './admin-client'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { getLocale } from '@/lib/i18n/server'
import { computeAccess } from '@/lib/access'
import { getDictionary } from '@/lib/i18n'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Администрација · Prati Plati',
}

export default async function AdminPage() {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const me = await prisma.user.findUnique({
    where: { id: userId },
    select: { isAdmin: true },
  })
  const locale = getLocale()
  const dict = getDictionary(locale)

  if (!me?.isAdmin) {
    return (
      <AppShell>
        <Card className="max-w-lg">
          <CardHeader>
            <CardTitle>{dict.admin.notAdmin}</CardTitle>
            <CardDescription>{dict.admin.notAdminBody}</CardDescription>
          </CardHeader>
          <CardContent />
        </Card>
      </AppShell>
    )
  }

  const [payments, messages, users] = await Promise.all([
    prisma.paymentRequest.findMany({
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      take: 100,
      include: { user: { select: { email: true } } },
    }),
    prisma.contactMessage.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      take: 200,
      select: {
        id: true,
        email: true,
        createdAt: true,
        trialEndsAt: true,
        subscriptionPaidUntil: true,
        isAdmin: true,
      },
    }),
  ])

  return (
    <AppShell>
      <AdminClient
        locale={locale}
        payments={payments.map((payment) => ({
          id: payment.id,
          email: payment.user.email,
          amount: payment.amount,
          reference: payment.reference,
          note: payment.note,
          status: payment.status,
          createdAt: payment.createdAt.toISOString(),
        }))}
        messages={messages.map((message) => ({
          id: message.id,
          name: message.name,
          email: message.email,
          subject: message.subject,
          message: message.message,
          handled: message.handled,
          createdAt: message.createdAt.toISOString(),
        }))}
        users={users.map((user) => {
          const access = computeAccess(user)
          return {
            id: user.id,
            email: user.email,
            status: access.status,
            trialEndsAt: access.trialEndsAt ? access.trialEndsAt.toLocaleDateString(locale) : null,
            paidUntil: access.paidUntil ? access.paidUntil.toLocaleDateString(locale) : null,
          }
        })}
      />
    </AppShell>
  )
}
