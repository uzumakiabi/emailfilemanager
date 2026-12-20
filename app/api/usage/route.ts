import { NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'

export const dynamic = 'force-dynamic'

const DEFAULT_DAILY_CAP = 400

export async function GET() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  const settings = await prisma.settings.findUnique({ where: { userId } })
  const cap = Math.max(1, settings?.dailySendCap ?? DEFAULT_DAILY_CAP)

  const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
  const used = await prisma.activityLog.count({
    where: { userId, action: 'SEND_FILE', status: 'SUCCESS', createdAt: { gte: since } },
  })

  return NextResponse.json({ cap, used, remaining: Math.max(0, cap - used) })
}
