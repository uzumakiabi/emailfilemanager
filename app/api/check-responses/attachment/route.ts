import { NextRequest, NextResponse } from 'next/server'
import { resolveProvider } from '@/lib/mail-provider'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

export async function GET(req: NextRequest) {
  const userId = await getCurrentUserId()
  if (!userId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  if (await accessDenied(userId)) {
    return NextResponse.json({ error: 'Subscription required' }, { status: 402 })
  }

  const { provider, error, needsReconnect } = await resolveProvider(userId)
  if (!provider) {
    return NextResponse.json({ error: error ?? 'Auth error', needsReconnect: Boolean(needsReconnect) }, { status: 400 })
  }

  const messageId = req.nextUrl.searchParams.get('messageId')
  const attachmentId = req.nextUrl.searchParams.get('attachmentId')
  const filename = req.nextUrl.searchParams.get('filename') ?? 'attachment'

  if (!messageId || !attachmentId) {
    return NextResponse.json({ error: 'messageId and attachmentId are required' }, { status: 400 })
  }

  try {
    const buf = await provider.getAttachment(messageId, attachmentId)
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
