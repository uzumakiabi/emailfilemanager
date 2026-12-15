import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { microsoftConfigured } from '@/lib/microsoft'

export const dynamic = 'force-dynamic'

export async function GET() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const account = await prisma.microsoftAccount.findUnique({ where: { userId } })
  return NextResponse.json({
    configured: microsoftConfigured(),
    connected: Boolean(account?.refreshToken),
    msEmail: account?.msEmail ?? null,
    needsReconnect: Boolean(account?.needsReconnect),
  })
}
