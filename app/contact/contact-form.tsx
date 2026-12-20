'use client'

import { useState } from 'react'
import { toast } from 'sonner'
import { Loader2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getDictionary, type Locale } from '@/lib/i18n'

export default function ContactForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale).contact
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '', website: '' })
  const [sending, setSending] = useState(false)
  const [sent, setSent] = useState(false)

  const update = (key: keyof typeof form) => (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((prev) => ({ ...prev, [key]: event.target.value }))
  }

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim() || !form.subject.trim() || !form.message.trim()) {
      toast.error(dict.required)
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      toast.error(dict.invalidEmail)
      return
    }
    if (form.message.trim().length < 10) {
      toast.error(dict.tooShort)
      return
    }
    setSending(true)
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify(form),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data?.error ?? dict.failed)
      }
      setSent(true)
      setForm({ name: '', email: '', subject: '', message: '', website: '' })
      toast.success(dict.sent)
    } catch (err: any) {
      toast.error(err?.message ?? dict.failed)
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div className="rounded-lg border border-border bg-card p-8 text-center">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
          <Send className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-display font-semibold">{dict.sent}</h2>
        <p className="mt-2 text-sm text-muted-foreground">{dict.sentBody}</p>
        <Button variant="outline" className="mt-6" onClick={() => setSent(false)}>
          {dict.submit}
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" data-allow-copy>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="contact-name">{dict.name}</Label>
          <Input id="contact-name" value={form.name} onChange={update('name')} placeholder={dict.namePlaceholder} autoComplete="name" />
        </div>
        <div className="space-y-2">
          <Label htmlFor="contact-email">{dict.email}</Label>
          <Input id="contact-email" type="email" value={form.email} onChange={update('email')} placeholder={dict.emailPlaceholder} autoComplete="email" />
        </div>
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-subject">{dict.subject}</Label>
        <Input id="contact-subject" value={form.subject} onChange={update('subject')} placeholder={dict.subjectPlaceholder} />
      </div>
      <div className="space-y-2">
        <Label htmlFor="contact-message">{dict.message}</Label>
        <Textarea id="contact-message" rows={7} value={form.message} onChange={update('message')} placeholder={dict.messagePlaceholder} />
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" tabIndex={-1} autoComplete="off" value={form.website} onChange={update('website')} />
      </div>
      <Button type="submit" disabled={sending} className="w-full sm:w-auto">
        {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        {sending ? dict.sending : dict.submit}
      </Button>
    </form>
  )
}
