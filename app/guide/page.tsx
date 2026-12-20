import Link from 'next/link'
import { ArrowRight, BookOpen, LifeBuoy, Sparkles } from 'lucide-react'
import PublicShell from '@/components/public-shell'
import AppShell from '@/components/app-shell'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { getDictionary } from '@/lib/i18n'
import { getLocale } from '@/lib/i18n/server'
import { getCurrentUserId } from '@/lib/session-helpers'

export const dynamic = 'force-dynamic'

export const metadata = {
  title: 'Упатство за користење · Prati Plati',
}

export default async function GuidePage() {
  const locale = getLocale()
  const dict = getDictionary(locale)
  const guide = dict.guide
  const userId = await getCurrentUserId()

  const body = (
    <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
      <aside className="lg:sticky lg:top-24 h-fit">
        <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">
          {guide.toc}
        </p>
        <nav className="flex flex-col gap-1 text-sm">
          {guide.sections.map((section, index) => (
            <a
              key={section.id}
              href={`#${section.id}`}
              className="flex items-start gap-2 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
            >
              <span className="font-mono text-[11px] pt-0.5 opacity-60">{String(index + 1).padStart(2, '0')}</span>
              <span>{section.title}</span>
            </a>
          ))}
          <a
            href="#faq"
            className="flex items-start gap-2 rounded-md px-2 py-1.5 text-muted-foreground hover:bg-accent hover:text-accent-foreground"
          >
            <span className="font-mono text-[11px] pt-0.5 opacity-60">FAQ</span>
            <span>{guide.faqTitle}</span>
          </a>
        </nav>
      </aside>

      <div className="min-w-0">
        <header className="mb-10">
          <div className="inline-flex items-center gap-2 rounded-full border border-border px-3 py-1 text-xs text-muted-foreground mb-4">
            <BookOpen className="w-3.5 h-3.5" />
            {guide.title}
          </div>
          <h1 className="text-3xl sm:text-4xl font-display font-bold tracking-tight">{guide.title}</h1>
          <p className="mt-3 text-muted-foreground max-w-2xl leading-relaxed">{guide.subtitle}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <Button asChild>
              <Link href={userId ? '/welcome' : '/signup'}>
                <Sparkles className="w-4 h-4" />
                {guide.openWizard}
              </Link>
            </Button>
            <Button asChild variant="outline">
              <Link href={userId ? '/dashboard' : '/login'}>
                {guide.backToDashboard}
                <ArrowRight className="w-4 h-4" />
              </Link>
            </Button>
          </div>
        </header>

        <div className="space-y-6">
          {guide.sections.map((section, index) => (
            <section key={section.id} id={section.id} className="scroll-mt-24">
              <Card>
                <CardHeader>
                  <div className="flex items-center gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-mono text-sm font-semibold">
                      {index + 1}
                    </span>
                    <CardTitle className="text-lg">{section.title}</CardTitle>
                  </div>
                  <CardDescription className="pt-2 leading-relaxed">{section.body}</CardDescription>
                </CardHeader>
                <CardContent>
                  <ol className="space-y-2">
                    {section.steps.map((step, stepIndex) => (
                      <li key={stepIndex} className="flex gap-3 text-sm leading-relaxed">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary/60" />
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                </CardContent>
              </Card>
            </section>
          ))}

          <section id="faq" className="scroll-mt-24 pt-4">
            <h2 className="text-2xl font-display font-bold tracking-tight mb-4">{guide.faqTitle}</h2>
            <div className="space-y-3">
              {guide.faq.map((item, index) => (
                <Card key={index} variant="ghost">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">{item.q}</CardTitle>
                  </CardHeader>
                  <CardContent className="text-sm text-muted-foreground leading-relaxed">{item.a}</CardContent>
                </Card>
              ))}
            </div>
          </section>

          <Card variant="interactive" className="mt-8">
            <CardHeader>
              <div className="flex items-center gap-2">
                <LifeBuoy className="w-4 h-4 text-primary" />
                <CardTitle className="text-base">{guide.needHelp}</CardTitle>
              </div>
              <CardDescription>{guide.needHelpBody}</CardDescription>
            </CardHeader>
            <CardContent>
              <Button asChild variant="outline" size="sm">
                <Link href="/contact">{guide.contactLink}</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )

  if (userId) return <AppShell>{body}</AppShell>
  return <PublicShell signedIn={false}>{body}</PublicShell>
}
