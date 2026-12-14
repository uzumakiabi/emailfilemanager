'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2, Save, AtSign, RotateCcw, Timer, Gauge } from 'lucide-react'

type Settings = { recipientEmail: string; sendDelayMs: number; dailySendCap: number }

const DEFAULTS: Settings = {
  recipientEmail: 'celaplata@ujp.gov.mk',
  sendDelayMs: 2000,
  dailySendCap: 400,
}

export default function SettingsClient({ initialSettings }: { initialSettings: Settings }) {
  const [recipientEmail, setRecipientEmail] = useState(initialSettings.recipientEmail)
  const [sendDelayMs, setSendDelayMs] = useState(String(initialSettings.sendDelayMs ?? DEFAULTS.sendDelayMs))
  const [dailySendCap, setDailySendCap] = useState(String(initialSettings.dailySendCap ?? DEFAULTS.dailySendCap))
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
          dailySendCap: Number(dailySendCap),
        }),
      })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        toast.error(d?.error ?? 'Failed to save')
        return
      }
      toast.success('Settings saved')
    } catch {
      toast.error('Network error')
    } finally {
      setSaving(false)
    }
  }

  const resetDefaults = () => {
    setRecipientEmail(DEFAULTS.recipientEmail)
    setSendDelayMs(String(DEFAULTS.sendDelayMs))
    setDailySendCap(String(DEFAULTS.dailySendCap))
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">Settings</h1>
        <p className="text-muted-foreground mt-1">Configure the recipient email and how fast files are sent.</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Workflow configuration</CardTitle>
          <CardDescription>Files are attached in the app and saved to your computer. No cloud folder is used.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSave} className="space-y-5">
            <Field
              id="recipientEmail"
              label="Recipient / sender email"
              help="Files are sent to this address, and responses are collected from it."
              icon={<AtSign className="w-4 h-4" />}
              value={recipientEmail}
              onChange={setRecipientEmail}
              placeholder="celaplata@ujp.gov.mk"
              type="email"
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Field
                id="sendDelayMs"
                label="Delay between emails (ms)"
                help="Spacing between sends so the provider does not treat a burst as spam. 2000 is a safe default."
                icon={<Timer className="w-4 h-4" />}
                value={sendDelayMs}
                onChange={setSendDelayMs}
                placeholder="2000"
                type="number"
              />
              <Field
                id="dailySendCap"
                label="Daily send cap"
                help="Maximum emails in a rolling 24 hours. Gmail free accounts allow 500."
                icon={<Gauge className="w-4 h-4" />}
                value={dailySendCap}
                onChange={setDailySendCap}
                placeholder="400"
                type="number"
              />
            </div>
            <div className="flex items-center gap-2 pt-2">
              <Button type="submit" disabled={saving}>
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save settings
              </Button>
              <Button type="button" variant="outline" onClick={resetDefaults} disabled={saving}>
                <RotateCcw className="w-4 h-4" /> Reset to defaults
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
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
