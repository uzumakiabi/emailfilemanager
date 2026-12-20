import { redirect } from 'next/navigation'
import AppShell from '@/components/app-shell'
import BillingClient from './billing-client'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { getLocale } from '@/lib/i18n/server'
import { getAccess, SUBSCRIPTION_PRICE_CENTS, formatMoney } from '@/lib/access'
import { BANK_DETAILS, paymentReference } from '@/lib/billing'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Претплата · Prati Plati',
}

export default async function BillingPage() {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')

  const [access, requests] = await Promise.all([
    getAccess(userId),
    prisma.paymentRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 20,
    }),
  ])

  const locale = getLocale()

  return (
    <AppShell>
      <BillingClient
        locale={locale}
        status={access.status}
        daysLeft={access.daysLeft}
        paidUntil={access.paidUntil ? access.paidUntil.toLocaleDateString(locale) : null}
        reference={paymentReference(userId)}
        amount={formatMoney(SUBSCRIPTION_PRICE_CENTS)}
        bank={BANK_DETAILS}
        requests={requests.map((request) => ({
          id: request.id,
          amount: request.amount,
          reference: request.reference,
          note: request.note,
          status: request.status,
          createdAt: request.createdAt.toISOString(),
        }))}
      />
    </AppShell>
  )
}
