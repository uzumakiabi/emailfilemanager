import { NextResponse } from 'next/server'
import { resolveProvider } from '@/lib/mail-provider'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  const { provider, error, needsReconnect } = await resolveProvider(userId)
  if (!provider) {
    return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })
  }

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })

  const recipient = settings.recipientEmail

  try {
    const { messages, attachments } = await provider.listResponses(recipient)

    if (messages === 0) {
      await prisma.activityLog.create({
        data: { userId, action: 'INFO', status: 'SUCCESS', message: `No new emails from ${recipient}` },
      })
      return NextResponse.json({
        processed: 0,
        messages: 0,
        attachments: [],
        provider: provider.kind,
        message: 'No new emails with attachments',
      })
    }

    return NextResponse.json({
      processed: messages,
      messages,
      attachments,
      provider: provider.kind,
    })
  } catch (e: any) {
    await prisma.activityLog.create({
      data: { userId, action: 'ERROR', status: 'FAILED', message: `Check responses error: ${e?.message ?? 'unknown'}` },
    })
    return NextResponse.json({ error: e?.message ?? 'Check error' }, { status: 500 })
  }
}
