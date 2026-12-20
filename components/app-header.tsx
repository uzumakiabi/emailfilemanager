'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { signOut } from 'next-auth/react'
import { Mail, LayoutDashboard, Settings as SettingsIcon, LogOut, BookOpen, CreditCard, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { ThemeToggle } from '@/components/theme-toggle'
import { LanguageSwitcher } from '@/components/language-switcher'
import { BrandMark, BRAND_NAME } from '@/components/brand'
import { cn } from '@/lib/utils'
import { getDictionary, type Dict, type Locale } from '@/lib/i18n'

export default function AppHeader({
  userEmail,
  userName,
  locale,
  isAdmin = false,
}: {
  userEmail: string
  userName: string | null
  locale: Locale
  isAdmin?: boolean
}) {
  const dict = getDictionary(locale)
  const pathname = usePathname()
  const navItems = [
    { href: '/dashboard', label: dict.nav.dashboard, icon: LayoutDashboard },
    { href: '/settings', label: dict.nav.settings, icon: SettingsIcon },
    { href: '/guide', label: dict.nav.guide, icon: BookOpen },
    { href: '/billing', label: dict.nav.billing, icon: CreditCard },
    ...(isAdmin ? [{ href: '/admin', label: dict.nav.admin, icon: ShieldCheck }] : []),
  ]
  return (
    <header className="sticky top-0 z-40 w-full bg-white/70 dark:bg-slate-950/70 backdrop-blur-md border-b border-border">
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 h-16 flex items-center justify-between">
        <Link href="/dashboard" className="flex min-w-0 items-center gap-2 font-display font-semibold text-base tracking-tight">
          <BrandMark />
          <span className="hidden truncate min-[380px]:inline">{BRAND_NAME}</span>
        </Link>
        <nav className="hidden md:flex items-center gap-1">
          {navItems.map((it) => {
            const active = pathname === it.href
            return (
              <Link
                key={it.href}
                href={it.href}
                className={cn(
                  'inline-flex items-center gap-2 px-3 py-2 rounded-md text-sm font-medium transition-colors',
                  active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
                )}
              >
                <it.icon className="w-4 h-4" />
                {it.label}
              </Link>
            )
          })}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          <div className="hidden lg:flex items-center gap-2 text-sm text-muted-foreground px-2">
            <Mail className="w-4 h-4" />
            <span className="max-w-[180px] truncate">{userName ?? userEmail}</span>
          </div>
          <LanguageSwitcher locale={locale} label={dict.common.language} />
          <ThemeToggle />
          <Button variant="outline" size="sm" onClick={() => signOut({ callbackUrl: '/login' })}>
            <LogOut className="w-4 h-4" />
            <span className="hidden sm:inline">{dict.common.signOut}</span>
          </Button>
        </div>
      </div>
      <nav className="md:hidden mx-auto w-full max-w-[1200px] px-4 pb-2 flex items-center gap-1 overflow-x-auto scrollbar-none">
        {navItems.map((it) => {
          const active = pathname === it.href
          return (
            <Link
              key={it.href}
              href={it.href}
              className={cn(
                'inline-flex shrink-0 items-center gap-2 whitespace-nowrap px-3 py-2 rounded-md text-sm font-medium transition-colors',
                active ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              <it.icon className="w-4 h-4" />
              {it.label}
            </Link>
          )
        })}
      </nav>
    </header>
  )
}
