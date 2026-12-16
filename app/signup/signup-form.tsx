'use client'

import { useState } from 'react'
import { signIn } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Button } from '@/components/ui/button'
import { toast } from 'sonner'
import { Loader2, UserPlus } from 'lucide-react'
import { getDictionary, type Dict, type Locale } from '@/lib/i18n'

export default function SignupForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale)
  const router = useRouter()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await fetch('/api/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        toast.error(data?.error ?? dict.signup.failed)
        return
      }
      const signInRes = await signIn('credentials', { email, password, redirect: false })
      if (signInRes?.ok) {
        toast.success(dict.signup.created)
        router.replace('/dashboard')
      } else {
        toast.error(dict.signup.createdNoLogin)
        router.replace('/login')
      }
    } catch {
      toast.error(dict.common.somethingWentWrong)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="text-xl">{dict.signup.cardTitle}</CardTitle>
        <CardDescription>{dict.signup.cardDescription}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">{dict.signup.name}</Label>
            <Input id="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={dict.signup.namePlaceholder} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">{dict.signup.email}</Label>
            <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password">{dict.signup.password}</Label>
            <Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} placeholder={dict.signup.passwordPlaceholder} />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <UserPlus className="w-4 h-4 mr-2" />}
            {dict.signup.submit}
          </Button>
          <p className="text-sm text-muted-foreground">
            {dict.signup.alreadyHave}{' '}
            <Link href="/login" className="text-primary font-medium hover:underline">{dict.signup.signIn}</Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
