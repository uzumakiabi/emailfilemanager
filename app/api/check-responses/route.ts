import { NextResponse } from 'next/server'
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

function collectAttachments(payload: any, acc: Array<{ filename: string; attachmentId: string; mimeType: string; size: number }> = []) {
  if (!payload) return acc
  if (payload?.filename && payload?.body?.attachmentId) {
    acc.push({
      filename: payload.filename,
      attachmentId: payload.body.attachmentId,
      mimeType: payload.mimeType ?? 'application/octet-stream',
      size: Number(payload.body.size ?? 0),
    })
  }
  const parts = payload?.parts ?? []
  for (const p of parts) collectAttachments(p, acc)
  return acc
}

export async function POST() {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { oauth2, error, needsReconnect } = await getAuthorizedClient(userId)
  if (!oauth2) return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })

  const recipient = settings.recipientEmail

  try {
    const gmail = google.gmail({ version: 'v1', auth: oauth2 })
    const processedLabelId = await ensureLabel(gmail, PROCESSED_LABEL)

    // Query for unprocessed messages from the sender with attachments
    const q = `from:${recipient} has:attachment${processedLabelId ? ` -label:${PROCESSED_LABEL}` : ''}`
    const msgList = await gmail.users.messages.list({ userId: 'me', q, maxResults: 100 })
    const messages = msgList?.data?.messages ?? []

    if (messages.length === 0) {
      await prisma.activityLog.create({
        data: { userId, action: 'INFO', status: 'SUCCESS', message: `No new emails from ${recipient}` },
      })
      return NextResponse.json({ processed: 0, messages: 0, attachments: [], message: 'No new emails with attachments' })
    }

    const attachments: Array<{
      messageId: string
      attachmentId: string
      filename: string
      mimeType: string
      size: number
      subject: string
    }> = []

    for (const m of messages) {
      try {
        const msg = await gmail.users.messages.get({ userId: 'me', id: m.id!, format: 'full' })
        const payload = msg?.data?.payload
        const headers = payload?.headers ?? []
        const subject = headers.find((h: any) => h?.name?.toLowerCase?.() === 'subject')?.value ?? '(no subject)'

        for (const att of collectAttachments(payload)) {
          attachments.push({
            messageId: m.id!,
            attachmentId: att.attachmentId,
            filename: att.filename || `attachment-${m.id}`,
            mimeType: att.mimeType,
            size: att.size,
            subject,
          })
        }
      } catch (e: any) {
        await prisma.activityLog.create({
          data: { userId, action: 'RECEIVE_FILE', sender: recipient, status: 'FAILED', message: `Message ${m.id} error: ${e?.message ?? 'unknown'}` },
        })
      }
    }

    return NextResponse.json({
      processed: messages.length,
      messages: messages.length,
      attachments,
    })
  } catch (e: any) {
    await prisma.activityLog.create({
      data: { userId, action: 'ERROR', status: 'FAILED', message: `Check responses error: ${e?.message ?? 'unknown'}` },
    })
    return NextResponse.json({ error: e?.message ?? 'Check error' }, { status: 500 })
  }
}
