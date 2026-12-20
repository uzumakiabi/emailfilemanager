import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/db'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'

export const dynamic = 'force-dynamic'

export async function GET() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) {
    settings = await prisma.settings.create({ data: { userId } })
  }
  return NextResponse.json({ settings })
}

export async function PUT(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  const body = await req.json().catch(() => ({}))
  const recipientEmail = typeof body?.recipientEmail === 'string' ? body.recipientEmail.trim() : undefined
  const sendDelayMs = Number.isFinite(Number(body?.sendDelayMs)) ? Math.max(0, Math.min(60_000, Math.trunc(Number(body.sendDelayMs)))) : undefined
  const dailySendCap = Number.isFinite(Number(body?.dailySendCap)) ? Math.max(1, Math.min(2000, Math.trunc(Number(body.dailySendCap)))) : undefined

  if (recipientEmail === '') {
    return NextResponse.json({ error: 'Recipient email cannot be empty' }, { status: 400 })
  }

  const settings = await prisma.settings.upsert({
    where: { userId },
    create: {
      userId,
      recipientEmail: recipientEmail ?? 'celaplata@ujp.gov.mk',
      ...(sendDelayMs !== undefined ? { sendDelayMs } : {}),
      ...(dailySendCap !== undefined ? { dailySendCap } : {}),
    },
    update: {
      ...(recipientEmail !== undefined ? { recipientEmail } : {}),
      ...(sendDelayMs !== undefined ? { sendDelayMs } : {}),
      ...(dailySendCap !== undefined ? { dailySendCap } : {}),
    },
  })
  return NextResponse.json({ settings })
}
