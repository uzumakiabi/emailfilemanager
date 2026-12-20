import Link from 'next/link'
import { Mail } from 'lucide-react'
import PublicShell from '@/components/public-shell'
import AppShell from '@/components/app-shell'
import ContactForm from './contact-form'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getDictionary } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n/server'
import { getCurrentUserId } from '@/lib/session-helpers'
import { CONTACT_EMAIL } from '@/lib/legal/locales'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Контакт · Prati Plati',
}

export default async function ContactPage() {
  const locale = getLocale()
  const dict = getDictionary(locale)
  const contact = dict.contact
  const userId = await getCurrentUserId()

  const body = (
    <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
      <div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">{contact.title}</h1>
        <p className="mt-3 text-muted-foreground max-w-xl leading-relaxed">{contact.subtitle}</p>
        <Card className="mt-8">
          <CardContent className="pt-6">
            <ContactForm locale={locale} />
          </CardContent>
        </Card>
      </div>
      <aside className="space-y-4">
        <Card variant="ghost">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">{contact.directTitle}</CardTitle>
            </div>
            <CardDescription>{contact.directBody}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <a
              href={`mailto:${CONTACT_EMAIL}`}
              className="block break-all text-sm font-medium text-primary hover:underline"
            >
              {CONTACT_EMAIL}
            </a>
            <p className="text-xs text-muted-foreground leading-relaxed">{contact.responseTime}</p>
          </CardContent>
        </Card>
        <Card variant="ghost">
          <CardContent className="pt-6 text-sm">
            <Link href="/guide" className="text-primary hover:underline">
              {dict.nav.guide}
            </Link>
          </CardContent>
        </Card>
      </aside>
    </div>
  )

  if (userId) return <AppShell>{body}</AppShell>
  return <PublicShell signedIn={false}>{body}</PublicShell>
}
