'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check, Loader2, Mail, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getDictionary, type Locale } from '@/lib/i18n'

type PaymentRow = {
  id: string
  email: string
  amount: number
  reference: string
  note: string | null
  status: string
  createdAt: string
}

type MessageRow = {
  id: string
  name: string
  email: string
  subject: string
  message: string
  handled: boolean
  createdAt: string
}

type UserRow = {
  id: string
  email: string
  status: string
  trialEndsAt: string | null
  paidUntil: string | null
}

export default function AdminClient({
  locale,
  payments,
  messages,
  users,
}: {
  locale: Locale
  payments: PaymentRow[]
  messages: MessageRow[]
  users: UserRow[]
}) {
  const dict = getDictionary(locale)
  const admin = dict.admin
  const router = useRouter()
  const [busy, setBusy] = useState<string | null>(null)

  async function reviewPayment(id: string, action: 'approve' | 'reject') {
    setBusy(id)
    try {
      const res = await fetch('/api/admin/payment', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id, action }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? dict.common.somethingWentWrong)
      }
      toast.success(action === 'approve' ? admin.approved : admin.rejected)
      router.refresh()
    } catch (err: any) {
      toast.error(err?.message ?? dict.common.somethingWentWrong)
    } finally {
      setBusy(null)
    }
  }

  async function markHandled(id: string) {
    setBusy(id)
    try {
      const res = await fetch('/api/admin/message', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      if (!res.ok) throw new Error(dict.common.somethingWentWrong)
      router.refresh()
    } catch (err: any) {
      toast.error(err?.message ?? dict.common.somethingWentWrong)
    } finally {
      setBusy(null)
    }
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-display font-bold tracking-tight">{admin.title}</h1>
        <p className="mt-2 text-muted-foreground">{admin.subtitle}</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{admin.paymentsTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {payments.length === 0 ? (
            <p className="text-sm text-muted-foreground">{admin.noPayments}</p>
          ) : (
            <ul className="divide-y divide-border">
              {payments.map((payment) => (
                <li key={payment.id} className="flex flex-col gap-3 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{payment.email}</p>
                    <p className="text-xs text-muted-foreground font-mono">
                      {payment.reference} · {(payment.amount / 100).toFixed(2)} € ·{' '}
                      {new Date(payment.createdAt).toLocaleDateString(dict.locale)}
                    </p>
                    {payment.note && <p className="text-xs text-muted-foreground mt-1">{payment.note}</p>}
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      variant={payment.status === 'approved' ? 'default' : payment.status === 'rejected' ? 'destructive' : 'secondary'}
                    >
                      {payment.status === 'approved'
                        ? dict.billing.statusApproved
                        : payment.status === 'rejected'
                          ? dict.billing.statusRejected
                          : dict.billing.statusPending}
                    </Badge>
                    {payment.status === 'pending' && (
                      <>
                        <Button size="sm" disabled={busy === payment.id} onClick={() => reviewPayment(payment.id, 'approve')}>
                          {busy === payment.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
                          {admin.approve}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={busy === payment.id}
                          onClick={() => reviewPayment(payment.id, 'reject')}
                        >
                          <X className="w-4 h-4" />
                          {admin.reject}
                        </Button>
                      </>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{admin.messagesTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {messages.length === 0 ? (
            <p className="text-sm text-muted-foreground">{admin.noMessages}</p>
          ) : (
            <ul className="divide-y divide-border">
              {messages.map((message) => (
                <li key={message.id} className="py-3">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <p className="text-sm font-medium">{message.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        {message.name} · {message.email} ·{' '}
                        {new Date(message.createdAt).toLocaleDateString(dict.locale)}
                      </p>
                      <p className="mt-2 text-sm whitespace-pre-wrap break-words">{message.message}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      {message.handled ? (
                        <Badge variant="secondary">{admin.handled}</Badge>
                      ) : (
                        <Button size="sm" variant="outline" disabled={busy === message.id} onClick={() => markHandled(message.id)}>
                          {busy === message.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                          {admin.markHandled}
                        </Button>
                      )}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{admin.usersTitle}</CardTitle>
          <CardDescription>{admin.subtitle}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                  <th className="py-2 pr-4">{admin.user}</th>
                  <th className="py-2 pr-4">{admin.status}</th>
                  <th className="py-2 pr-4">{admin.trialEnds}</th>
                  <th className="py-2">{admin.paidUntil}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((user) => (
                  <tr key={user.id}>
                    <td className="py-2 pr-4 font-medium">{user.email}</td>
                    <td className="py-2 pr-4">
                      <Badge variant={user.status === 'active' ? 'default' : user.status === 'trialing' ? 'secondary' : 'destructive'}>
                        {user.status}
                      </Badge>
                    </td>
                    <td className="py-2 pr-4 text-muted-foreground">{user.trialEndsAt ?? '—'}</td>
                    <td className="py-2 text-muted-foreground">{user.paidUntil ?? '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
