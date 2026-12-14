import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'
import { getAuthorizedClient } from '@/lib/google'
import { getCurrentUserId } from '@/lib/session-helpers'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const PROCESSED_LABEL = 'EFM-Processed'

async function ensureLabel(gmail: any, name: string): Promise<string | null> {
  try {
    const list = await gmail.users.labels.list({ userId: 'me' })
    const existing = (list?.data?.labels ?? []).find((l: any) => l?.name === name)
    if (existing?.id) return existing.id
    const created = await gmail.users.labels.create({
      userId: 'me',
      requestBody: { name, labelListVisibility: 'labelShow', messageListVisibility: 'show' },
    })
    return created?.data?.id ?? null
  } catch {
    return null
  }
}

type MarkItem = { messageId: string; filenames: string[]; subject?: string }

export async function POST(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { oauth2, error, needsReconnect } = await getAuthorizedClient(userId)
  if (!oauth2) return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })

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
    const gmail = google.gmail({ version: 'v1', auth: oauth2 })
    const processedLabelId = await ensureLabel(gmail, PROCESSED_LABEL)

    let marked = 0
    for (const item of items) {
      if (processedLabelId) {
        try {
          await gmail.users.messages.modify({ userId: 'me', id: item.messageId, requestBody: { addLabelIds: [processedLabelId] } })
          marked += 1
        } catch {}
      }
      const filenames = Array.isArray(item.filenames) ? item.filenames : []
      for (const filename of filenames) {
        await prisma.activityLog.create({
          data: {
            userId,
            action: 'RECEIVE_FILE',
            fileName: filename,
            sender: recipient,
            status: 'SUCCESS',
            message: `Saved to your computer (email: ${item.subject ?? '(no subject)'})`,
          },
        })
      }
    }

    return NextResponse.json({ marked })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Mark error' }, { status: 500 })
  }
}
