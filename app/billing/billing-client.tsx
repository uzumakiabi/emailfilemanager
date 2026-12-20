'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import { Check, Copy, CreditCard, Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { getDictionary, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type PaymentRequestRow = {
  id: string
  amount: number
  reference: string
  note: string | null
  status: string
  createdAt: string
}

export default function BillingClient({
  locale,
  status,
  daysLeft,
  paidUntil,
  reference,
  amount,
  bank,
  requests,
}: {
  locale: Locale
  status: 'trialing' | 'active' | 'expired'
  daysLeft: number
  paidUntil: string | null
  reference: string
  amount: string
  bank: { holder: string; bank: string; iban: string; currency: string }
  requests: PaymentRequestRow[]
}) {
  const dict = getDictionary(locale)
  const billing = dict.billing
  const router = useRouter()

  const [note, setNote] = useState('')
  const [sending, setSending] = useState(false)
  const [copied, setCopied] = useState(false)

  async function copyReference() {
    try {
      await navigator.clipboard.writeText(reference)
      setCopied(true)
      toast.success(billing.copied)
      setTimeout(() => setCopied(false), 2000)
    } catch {
      toast.error(dict.common.somethingWentWrong)
    }
  }

  async function submitRequest(event: React.FormEvent) {
    event.preventDefault()
    setSending(true)
    try {
      const res = await fetch('/api/billing/request', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ note }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? billing.requestFailed)
      }
      setNote('')
      toast.success(billing.requestSent)
      router.refresh()
    } catch (err: any) {
      toast.error(err?.message ?? billing.requestFailed)
    } finally {
      setSending(false)
    }
  }

  const statusLabel =
    status === 'active' ? billing.active : status === 'trialing' ? billing.trialActive : billing.trialEnded

  const statusTone =
    status === 'active'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/30'
      : status === 'trialing'
        ? 'bg-primary/10 text-primary border-primary/30'
        : 'bg-destructive/10 text-destructive border-destructive/30'

  const rows: { label: string; value: string }[] = [
    { label: billing.holder, value: bank.holder },
    { label: billing.bank, value: bank.bank },
    { label: billing.iban, value: bank.iban },
    { label: billing.currency, value: bank.currency },
    { label: billing.amount, value: amount },
  ]

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-3xl font-display font-bold tracking-tight">{billing.title}</h1>
        <p className="mt-2 text-muted-foreground">{billing.subtitle}</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{billing.planName}</CardDescription>
            <CardTitle className="text-2xl">{billing.price}</CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">{billing.perMonth}</CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{billing.title}</CardDescription>
            <CardTitle className="text-lg">
              <span className={cn('inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium', statusTone)}>
                {statusLabel}
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent className="text-xs text-muted-foreground">
            {status === 'active' && paidUntil
              ? billing.activeUntil(paidUntil)
              : status === 'trialing'
                ? billing.daysLeft(daysLeft)
                : billing.paywallBody}
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>{billing.reference}</CardDescription>
            <CardTitle className="font-mono text-lg">{reference}</CardTitle>
          </CardHeader>
          <CardContent>
            <Button variant="outline" size="sm" onClick={copyReference}>
              {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
              {copied ? billing.copied : billing.copyReference}
            </Button>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-primary" />
            <CardTitle className="text-lg">{billing.bankTitle}</CardTitle>
          </div>
          <CardDescription className="leading-relaxed">{billing.bankBody}</CardDescription>
        </CardHeader>
        <CardContent>
          <dl className="divide-y divide-border rounded-lg border border-border">
            {rows.map((row) => (
              <div key={row.label} className="flex flex-col gap-1 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                <dt className="text-xs uppercase tracking-wide text-muted-foreground">{row.label}</dt>
                <dd className="font-mono text-sm">{row.value}</dd>
              </div>
            ))}
          </dl>
          <p className="mt-3 text-xs text-muted-foreground">{billing.referenceHelp}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{billing.requestTitle}</CardTitle>
          <CardDescription>{billing.requestBody}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={submitRequest} className="space-y-3" data-allow-copy>
            <div className="space-y-2">
              <Label htmlFor="billing-note">{billing.noteLabel}</Label>
              <Textarea
                id="billing-note"
                rows={3}
                value={note}
                onChange={(event) => setNote(event.target.value)}
                placeholder={billing.notePlaceholder}
              />
            </div>
            <Button type="submit" disabled={sending}>
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {billing.submitRequest}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-lg">{billing.historyTitle}</CardTitle>
        </CardHeader>
        <CardContent>
          {requests.length === 0 ? (
            <p className="text-sm text-muted-foreground">{billing.noHistory}</p>
          ) : (
            <ul className="divide-y divide-border">
              {requests.map((request) => (
                <li key={request.id} className="flex flex-col gap-1 py-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{request.reference}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(request.createdAt).toLocaleDateString(dict.locale)}
                      {request.note ? ` · ${request.note}` : ''}
                    </p>
                  </div>
                  <Badge
                    variant={request.status === 'approved' ? 'default' : request.status === 'rejected' ? 'destructive' : 'secondary'}
                  >
                    {request.status === 'approved'
                      ? billing.statusApproved
                      : request.status === 'rejected'
                        ? billing.statusRejected
                        : billing.statusPending}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
