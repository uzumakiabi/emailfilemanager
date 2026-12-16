'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2, Save, AtSign, RotateCcw, Timer, KeyRound } from 'lucide-react'
import { getDictionary, type Dict, type Locale } from '@/lib/i18n'

type Settings = { recipientEmail: string; sendDelayMs: number }

const DEFAULTS: Settings = {
  recipientEmail: 'celaplata@ujp.gov.mk',
  sendDelayMs: 2000,
}

export default function SettingsClient({ initialSettings, locale }: { initialSettings: Settings; locale: Locale }) {
  const dict = getDictionary(locale)
  const [recipientEmail, setRecipientEmail] = useState(initialSettings.recipientEmail)
  const [sendDelayMs, setSendDelayMs] = useState(String(initialSettings.sendDelayMs ?? DEFAULTS.sendDelayMs))
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const r = await fetch('/api/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          recipientEmail: recipientEmail.trim(),
          sendDelayMs: Number(sendDelayMs),
        }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        toast.error(d?.error ?? dict.settings.saveFailed)
        return
      }
      toast.success(dict.settings.saved)
    } catch {
      toast.error(dict.common.networkError)
    } finally {
      setSaving(false)
    }
  }

  const resetDefaults = () => {
    setRecipientEmail(DEFAULTS.recipientEmail)
    setSendDelayMs(String(DEFAULTS.sendDelayMs))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">{dict.settings.title}</h1>
        <p className="text-muted-foreground mt-1">{dict.settings.subtitle}</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>{dict.settings.cardTitle}</CardTitle>
          <CardDescription>{dict.settings.cardDescription}</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <Field
              id="recipientEmail"
              label={dict.settings.recipientLabel}
              help={dict.settings.recipientHelp}
              icon={<AtSign className="w-4 h-4" />}
              value={recipientEmail}
              onChange={setRecipientEmail}
              placeholder="celaplata@ujp.gov.mk"
              type="email"
            />
            <Field
              id="sendDelayMs"
              label={dict.settings.delayLabel}
              help={dict.settings.delayHelp}
              icon={<Timer className="w-4 h-4" />}
              value={sendDelayMs}
              onChange={setSendDelayMs}
              placeholder="2000"
              type="number"
            />
            <div className="flex items-center gap-2 pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                {dict.settings.save}
              </Button>
              <Button type="button" variant="outline" onClick={resetDefaults} disabled={saving}>
                <RotateCcw className="w-4 h-4" /> {dict.settings.reset}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <ChangePasswordCard dict={dict} />
    </div>
  )
}

function ChangePasswordCard({ dict }: { dict: Dict }) {
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [saving, setSaving] = useState(false)

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (newPassword.length < 6) {
      toast.error(dict.password.tooShort)
      return
    }
    if (newPassword !== confirmPassword) {
      toast.error(dict.password.mismatch)
      return
    }
    setSaving(true)
    try {
      const r = await fetch('/api/account/password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        toast.error(d?.error ?? dict.password.changeFailed)
        return
      }
      toast.success(dict.password.changed)
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch {
      toast.error(dict.common.networkError)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>{dict.password.changeTitle}</CardTitle>
        <CardDescription>{dict.password.changeDescription}</CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={submit} className="space-y-5">
          <Field
            id="currentPassword"
            label={dict.password.currentPassword}
            icon={<KeyRound className="w-4 h-4" />}
            value={currentPassword}
            onChange={setCurrentPassword}
            placeholder="••••••••"
            type="password"
          />
          <Field
            id="newPassword"
            label={dict.password.newPassword}
            icon={<KeyRound className="w-4 h-4" />}
            value={newPassword}
            onChange={setNewPassword}
            placeholder="••••••••"
            type="password"
          />
          <Field
            id="confirmPassword"
            label={dict.password.confirmPassword}
            icon={<KeyRound className="w-4 h-4" />}
            value={confirmPassword}
            onChange={setConfirmPassword}
            placeholder="••••••••"
            type="password"
          />
          <div className="pt-2">
            <Button type="submit" disabled={saving}>
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
              {dict.password.changeSubmit}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}

function Field({ id, label, help, icon, value, onChange, placeholder, type = 'text' }: {
  id: string; label: string; help?: string; icon: React.ReactNode; value: string; onChange: (v: string) => void; placeholder?: string; type?: string
}) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      <div className="relative">
        <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">{icon}</span>
        <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="pl-10" />
      </div>
      {help && <p className="text-xs text-muted-foreground">{help}</p>}
    </div>
  )
}
