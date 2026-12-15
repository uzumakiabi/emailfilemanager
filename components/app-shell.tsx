import AppHeader from '@/components/app-header'
import Link from 'next/link'
import { BRAND_NAME } from '@/components/brand'
import { getCurrentUserId } from '@/lib/session-helpers'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/db'

export default async function AppShell({ children }: { children: React.ReactNode }) {
  const userId = await getCurrentUserId()
  if (!userId) redirect('/login')
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { email: true, name: true } })
  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
      <AppHeader userEmail={user?.email ?? ''} userName={user?.name ?? null} />
      <div className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 py-8">
        {children}
      </div>
      <footer className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 pb-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>© {new Date().getFullYear()} {BRAND_NAME}</span>
        <nav className="flex items-center gap-4">
          <Link href="/privacy" className="hover:text-foreground hover:underline">
            Privacy Policy
          </Link>
          <Link href="/terms" className="hover:text-foreground hover:underline">
            Terms of Service
          </Link>
        </nav>
      </footer>
    </div>
  )
}
