'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { toast } from 'sonner'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CreditCard,
  Loader2,
  Mail,
  Send,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { getDictionary, type Locale } from '@/lib/i18n'
import { cn } from '@/lib/utils'

type Provider = 'google' | 'microsoft'

export default function WelcomeWizard({
  locale,
  initialRecipient,
  trialDays,
  google,
  microsoft,
}: {
  locale: Locale
  initialRecipient: string
  trialDays: number
  google: { configured: boolean; connected: boolean; email: string | null }
  microsoft: { configured: boolean; connected: boolean; email: string | null }
}) {
  const dict = getDictionary(locale)
  const wizard = dict.wizard
  const mailbox = dict.mailbox
  const router = useRouter()

  const [step, setStep] = useState(0)
  const [recipient, setRecipient] = useState(initialRecipient)
  const [savingRecipient, setSavingRecipient] = useState(false)
  const [connecting, setConnecting] = useState<Provider | null>(null)
  const [finishing, setFinishing] = useState(false)

  const total = 5

  async function complete(destination: string) {
    setFinishing(true)
    try {
      await fetch('/api/onboarding/complete', { method: 'POST' })
    } catch {
      // Non-fatal: the wizard can be reopened from the header.
    } finally {
      router.push(destination)
      router.refresh()
    }
  }

  async function connect(provider: Provider) {
    setConnecting(provider)
    try {
      const res = await fetch(`/api/${provider}/connect`)
      const data = await res.json().catch(() => ({}))
      if (!res.ok || !data?.url) throw new Error(data?.error ?? dict.common.somethingWentWrong)
      window.location.href = data.url
    } catch (err: any) {
      toast.error(err?.message ?? dict.common.somethingWentWrong)
      setConnecting(null)
    }
  }

  async function saveRecipient() {
    if (!recipient.trim()) {
      toast.error(dict.contact.required)
      return
    }
    setSavingRecipient(true)
    try {
      const res = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ recipientEmail: recipient.trim() }),
      })
      if (!res.ok) throw new Error(dict.settings.saveFailed)
      toast.success(wizard.step3Saved)
    } catch (err: any) {
      toast.error(err?.message ?? dict.settings.saveFailed)
    } finally {
      setSavingRecipient(false)
    }
  }

  const connectedProvider: Provider | null = google.connected
    ? 'google'
    : microsoft.connected
      ? 'microsoft'
      : null

  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="mb-6">
        <div className="flex items-center justify-between text-xs text-muted-foreground mb-2">
          <span>{wizard.stepOf(step + 1, total)}</span>
          <span>{Math.round(((step + 1) / total) * 100)}%</span>
        </div>
        <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{ width: `${((step + 1) / total) * 100}%` }}
          />
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-display">{wizard.title}</CardTitle>
          <CardDescription>{wizard.subtitle}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {step === 0 && (
            <div className="space-y-4">
              <h3 className="text-lg font-display font-semibold">{wizard.step1Title}</h3>
              <p className="text-sm text-muted-foreground">{wizard.step1Body}</p>
              <ul className="space-y-2">
                {wizard.step1Points.map((point, index) => (
                  <li key={index} className="flex gap-3 text-sm">
                    <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary text-[11px] font-semibold">
                      {index + 1}
                    </span>
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <h3 className="text-lg font-display font-semibold">{wizard.step2Title}</h3>
              <p className="text-sm text-muted-foreground">{wizard.step2Body}</p>
              <div className="grid gap-3 sm:grid-cols-2">
                {(['google', 'microsoft'] as Provider[]).map((provider) => {
                  const status = provider === 'google' ? google : microsoft
                  const isConnected = status.connected
                  const label = provider === 'google' ? mailbox.google : mailbox.microsoft
                  const desc = provider === 'google' ? mailbox.googleDesc : mailbox.microsoftDesc
                  return (
                    <button
                      key={provider}
                      type="button"
                      disabled={!status.configured || connecting !== null}
                      onClick={() => connect(provider)}
                      className={cn(
                        'rounded-lg border p-4 text-left transition-colors',
                        isConnected
                          ? 'border-primary bg-primary/5'
                          : 'border-border hover:border-primary/50 hover:bg-accent',
                        !status.configured && 'opacity-50 cursor-not-allowed',
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-medium text-sm">{label}</span>
                        {isConnected ? (
                          <Check className="w-4 h-4 text-primary" />
                        ) : connecting === provider ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : null}
                      </div>
                      <p className="mt-1 text-xs text-muted-foreground">{desc}</p>
                      <p className="mt-2 text-xs font-medium text-primary">
                        {isConnected
                          ? status.email ?? mailbox.connected
                          : status.configured
                            ? mailbox.connect
                            : mailbox.notConnected}
                      </p>
                    </button>
                  )
                })}
              </div>
              <p className="text-xs text-muted-foreground">{wizard.step2Hint}</p>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h3 className="text-lg font-display font-semibold">{wizard.step3Title}</h3>
              <p className="text-sm text-muted-foreground">{wizard.step3Body}</p>
              <div className="space-y-2">
                <Label htmlFor="wizard-recipient">{wizard.step3Label}</Label>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <Input
                    id="wizard-recipient"
                    type="email"
                    value={recipient}
                    onChange={(event) => setRecipient(event.target.value)}
                    placeholder="celaplata@ujp.gov.mk"
                  />
                  <Button type="button" variant="outline" onClick={saveRecipient} disabled={savingRecipient}>
                    {savingRecipient ? <Loader2 className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
                    {wizard.step3Save}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h3 className="text-lg font-display font-semibold">{wizard.step4Title}</h3>
              <p className="text-sm text-muted-foreground">{wizard.step4Body}</p>
              <Button type="button" variant="outline" onClick={() => complete('/dashboard')} disabled={finishing}>
                <Send className="w-4 h-4" />
                {wizard.step4Cta}
              </Button>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h3 className="text-lg font-display font-semibold">{wizard.step5Title}</h3>
              <p className="text-sm text-muted-foreground">{wizard.step5Body(trialDays)}</p>
              <ul className="space-y-2">
                {wizard.step5Points.map((point, index) => (
                  <li key={index} className="flex gap-3 text-sm">
                    <CreditCard className="mt-0.5 w-4 h-4 shrink-0 text-primary" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
              <Button type="button" variant="outline" onClick={() => complete('/billing')} disabled={finishing}>
                {wizard.step5Cta}
              </Button>
            </div>
          )}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => complete('/dashboard')}
              disabled={finishing}
            >
              {wizard.skip}
            </Button>
            <div className="flex items-center gap-2">
              {step > 0 && (
                <Button type="button" variant="outline" onClick={() => setStep((s) => Math.max(0, s - 1))}>
                  <ArrowLeft className="w-4 h-4" />
                  {wizard.back}
                </Button>
              )}
              {step < total - 1 ? (
                <Button type="button" onClick={() => setStep((s) => Math.min(total - 1, s + 1))}>
                  {wizard.next}
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
                <Button type="button" onClick={() => complete('/dashboard')} disabled={finishing}>
                  {finishing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                  {wizard.finish}
                </Button>
              )}
            </div>
          </div>

          {connectedProvider && step === 1 && (
            <p className="text-xs text-primary">{mailbox.connected}</p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
