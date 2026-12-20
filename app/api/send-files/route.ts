import { NextRequest, NextResponse } from 'next/server'
import { resolveProvider } from '@/lib/mail-provider'
import { getCurrentUserId } from '@/lib/session-helpers'
import { accessDenied } from '@/lib/access'
import { prisma } from '@/lib/db'

export const dynamic = 'force-dynamic'
export const maxDuration = 300

const MAX_FILE_BYTES = 18 * 1024 * 1024
const MAX_FILES = 100
const DEFAULT_SEND_DELAY_MS = 2000
const DEFAULT_DAILY_CAP = 400

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRateLimit(e: any): boolean {
  const status = Number(e?.code ?? e?.response?.status ?? 0)
  const message = String(e?.message ?? '')
  return status === 429 || /rate limit|too many|quota|throttl/i.test(message)
}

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

  let settings = await prisma.settings.findUnique({ where: { userId } })
  if (!settings) settings = await prisma.settings.create({ data: { userId } })

  const recipient = settings.recipientEmail

  let form: FormData
  try {
    form = await req.formData()
  } catch {
    return NextResponse.json({ error: 'Could not read the uploaded files' }, { status: 400 })
  }

  const uploads = form.getAll('files').filter((v): v is File => typeof (v as any)?.arrayBuffer === 'function')

  if (uploads.length === 0) {
    return NextResponse.json({ error: 'No files selected' }, { status: 400 })
  }
  if (uploads.length > MAX_FILES) {
    return NextResponse.json({ error: `Too many files (${uploads.length}). Maximum is ${MAX_FILES} per send.` }, { status: 400 })
  }

  try {
    const sendDelayMs = Math.max(0, settings.sendDelayMs ?? DEFAULT_SEND_DELAY_MS)
    const dailyCap = Math.max(1, settings.dailySendCap ?? DEFAULT_DAILY_CAP)

    const since = new Date(Date.now() - 24 * 60 * 60 * 1000)
    const sentLast24h = await prisma.activityLog.count({
      where: { userId, action: 'SEND_FILE', status: 'SUCCESS', createdAt: { gte: since } },
    })
    const remaining = dailyCap - sentLast24h
    if (remaining <= 0) {
      return NextResponse.json(
        {
          error: `Daily send limit reached (${sentLast24h}/${dailyCap} in the last 24 hours). Try again later or raise the limit in Settings.`,
          sent: 0,
          failed: 0,
          total: uploads.length,
          dailyCap,
          sentLast24h,
        },
        { status: 429 },
      )
    }

    let sent = 0
    let failed = 0
    let skipped = 0
    const results: Array<{ name: string; ok: boolean; error?: string }> = []

    for (const upload of uploads) {
      const fileName = upload.name || 'file'

      if (sent >= remaining) {
        skipped += 1
        results.push({ name: fileName, ok: false, error: `Skipped: daily limit of ${dailyCap} reached` })
        continue
      }

      try {
        if (upload.size > MAX_FILE_BYTES) {
          throw new Error(`File is ${(upload.size / 1024 / 1024).toFixed(1)} MB, over the ${MAX_FILE_BYTES / 1024 / 1024} MB email limit`)
        }

        const content = Buffer.from(await upload.arrayBuffer())

        let attempt = 0
        for (;;) {
          try {
            await provider.sendFile({
              to: recipient,
              filename: fileName,
              mimeType: upload.type || 'application/octet-stream',
              content,
            })
            break
          } catch (sendErr: any) {
            if (isRateLimit(sendErr) && attempt < 3) {
              await sleep(1000 * Math.pow(2, attempt))
              attempt += 1
              continue
            }
            throw sendErr
          }
        }

        sent += 1
        results.push({ name: fileName, ok: true })
        await prisma.activityLog.create({
          data: {
            userId,
            action: 'SEND_FILE',
            fileName,
            recipient,
            status: 'SUCCESS',
            message: `Sent to ${recipient} via ${provider.kind}`,
          },
        })

        if (sendDelayMs > 0) {
          await sleep(sendDelayMs + Math.floor(Math.random() * 1000))
        }
      } catch (e: any) {
        failed += 1
        results.push({ name: fileName, ok: false, error: e?.message ?? 'unknown error' })
        await prisma.activityLog.create({
          data: { userId, action: 'SEND_FILE', fileName, recipient, status: 'FAILED', message: e?.message ?? 'unknown error' },
        })
      }
    }

    return NextResponse.json({
      sent,
      failed,
      skipped,
      total: uploads.length,
      recipient,
      provider: provider.kind,
      dailyCap,
      sentLast24h,
      results,
    })
  } catch (e: any) {
    await prisma.activityLog.create({
      data: { userId, action: 'ERROR', status: 'FAILED', message: `Send files error: ${e?.message ?? 'unknown'}` },
    })
    return NextResponse.json({ error: e?.message ?? 'Send error' }, { status: 500 })
  }
}
