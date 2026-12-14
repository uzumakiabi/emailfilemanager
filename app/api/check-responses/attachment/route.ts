import { NextRequest, NextResponse } from 'next/server'
import { google } from 'googleapis'
import { getAuthorizedClient } from '@/lib/google'
import { getCurrentUserId } from '@/lib/session-helpers'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { oauth2, error, needsReconnect } = await getAuthorizedClient(userId)
  if (!oauth2) return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })

  const messageId = req.nextUrl.searchParams.get('messageId')
  const attachmentId = req.nextUrl.searchParams.get('attachmentId')
  const filename = req.nextUrl.searchParams.get('filename') ?? 'attachment'

  if (!messageId || !attachmentId) {
    return NextResponse.json({ error: 'messageId and attachmentId are required' }, { status: 400 })
  }

  try {
    const gmail = google.gmail({ version: 'v1', auth: oauth2 })
    const attRes = await gmail.users.messages.attachments.get({ userId: 'me', messageId, id: attachmentId })
    const data = attRes?.data?.data
    if (!data) return NextResponse.json({ error: 'Empty attachment data' }, { status: 404 })

    const buf = Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64')
    const safeName = filename.replace(/["\r\n]/g, '')

    return new NextResponse(new Uint8Array(buf), {
      status: 200,
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(buf.length),
        'Content-Disposition': `attachment; filename="${safeName}"; filename*=UTF-8''${encodeURIComponent(safeName)}`,
        'Cache-Control': 'no-store',
      },
    })
  } catch (e: any) {
    return NextResponse.json({ error: e?.message ?? 'Attachment download error' }, { status: 500 })
  }
}
