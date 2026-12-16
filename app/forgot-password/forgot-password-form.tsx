'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2, MailCheck, Send } from 'lucide-react'
import { getDictionary, type Locale } from '@/lib/i18n'

export default function ForgotPasswordForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale)
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [sent, setSent] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const r = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim() }),
      })
      if (!r.ok) {
        const d = await r.json().catch(() => ({}))
        toast.error(d?.error ?? dict.common.somethingWentWrong)
        return
      }
      setSent(true)
    } catch {
      toast.error(dict.common.networkError)
    } finally {
      setLoading(false)
    }
  }

  if (sent) {
    return (
      <Card className="shadow-lg">
        <CardHeader>
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center mb-2">
            <MailCheck className="w-5 h-5" />
          </div>
          <CardTitle className="text-xl">{dict.password.sentTitle}</CardTitle>
          <CardDescription>{dict.password.sentBody}</CardDescription>
        </CardHeader>
        <CardFooter>
          <Button asChild variant="outline" className="w-full">
            <Link href="/login">{dict.password.backToLogin}</Link>
          </Button>
        </CardFooter>
      </Card>
    )
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">{dict.password.forgotCardTitle}</CardTitle>
        <CardDescription>{dict.password.forgotCardDescription}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{dict.login.email}</Label>
            <Input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
            />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
            {dict.password.sendLink}
          </Button>
          <p className="text-sm text-muted-foreground">
            <Link href="/login" className="text-primary font-medium hover:underline">
              {dict.password.backToLogin}
            </Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
