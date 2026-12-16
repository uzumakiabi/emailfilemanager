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
import { Loader2, LogIn } from 'lucide-react'
import { getDictionary, type Dict, type Locale } from '@/lib/i18n'

export default function LoginForm({ locale }: { locale: Locale }) {
  const dict = getDictionary(locale)
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    try {
      const res = await signIn('credentials', { email, password, redirect: false })
      if (res?.error) {
        toast.error(dict.login.invalid)
      } else if (res?.ok) {
        toast.success(dict.login.signedIn)
        router.replace('/dashboard')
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
        <CardTitle className="text-xl">{dict.login.cardTitle}</CardTitle>
        <CardDescription>{dict.login.cardDescription}</CardDescription>
      </CardHeader>
      <form onSubmit={handleSubmit}>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="email">{dict.login.email}</Label>
            <Input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="password">{dict.login.password}</Label>
              <Link href="/forgot-password" className="text-xs text-primary font-medium hover:underline">
                {dict.login.forgot}
              </Link>
            </div>
            <Input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </div>
        </CardContent>
        <CardFooter className="flex flex-col gap-3">
          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <LogIn className="w-4 h-4 mr-2" />}
            {dict.login.submit}
          </Button>
          <p className="text-sm text-muted-foreground">
            {dict.login.noAccount}{' '}
            <Link href="/signup" className="text-primary font-medium hover:underline">{dict.login.signUp}</Link>
          </p>
        </CardFooter>
      </form>
    </Card>
  )
}
