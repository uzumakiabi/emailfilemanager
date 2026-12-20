import { NextRequest, NextResponse } from 'next/server'
import { resolveProvider, type MarkItem } from '@/lib/mail-provider'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  const { provider, error, needsReconnect } = await resolveProvider(userId)
  if (!provider) {
    return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })
  }

  const body = await req.json().catch(() => ({}))
  const items: MarkItem[] = Array.isArray(body?.items)
    ? body.items.filter((i: any) => typeof i?.messageId === 'string' && i.messageId)
    : []

  if (items.length === 0) {
    return NextResponse.json({ marked: 0 })
  }

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })
  const recipient = settings.recipientEmail

  try {
    const marked = await provider.markProcessed(items)

    for (const item of items) {
      const filenames = Array.isArray(item.filenames) ? item.filenames : []
      for (const filename of filenames) {
        await prisma.activityLog.create({
          data: {
            userId,
            action: 'RECEIVE_FILE',
            fileName: filename,
            sender: recipient,
            status: 'SUCCESS',
            message: `Saved to your computer via ${provider.kind} (email: ${item.subject ?? '(no subject)'})`,
          },
        })
      }
    }

    return NextResponse.json({ marked })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Mark error' }, { status: 500 })
  }
}
