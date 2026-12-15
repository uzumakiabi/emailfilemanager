import { google } from 'googleapis'
import { getAuthorizedClient, googleConfigured } from './google'
import {
  getMicrosoftAuthorizedClient,
  sendGraphMail,
  listGraphResponses,
  getGraphAttachment,
  markGraphProcessed,
  microsoftConfigured,
} from './microsoft'

export type ProviderKind = 'google' | 'microsoft'

export type MailAttachment = {
  messageId: string
  attachmentId: string
  filename: string
  mimeType: string
  size: number
  subject: string
}

export type MarkItem = { messageId: string; filenames: string[]; subject?: string }

export type MailProvider = {
  kind: ProviderKind
  email: string | null
  sendFile: (p: { to: string; filename: string; mimeType: string; content: Buffer }) => Promise<void>
  listResponses: (recipient: string) => Promise<{ messages: number; attachments: MailAttachment[] }>
  getAttachment: (messageId: string, attachmentId: string) => Promise<Buffer>
  markProcessed: (items: MarkItem[]) => Promise<number>
}

const PROCESSED_LABEL = 'EFM-Processed'

function base64Url(input: Buffer | string): string {
  const b = Buffer.isBuffer(input) ? input : Buffer.from(input)
  return b.toString('base64').replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '')
}

function buildRawEmail(params: { from: string; to: string; fileName: string; mimeType: string; fileContent: Buffer }): string {
  const { from, to, fileName, mimeType, fileContent } = params
  const boundary = `__boundary_${Math.random().toString(36).slice(2)}__`
  const safeName = fileName.replace(/"/g, '')
  const attachment = fileContent.toString('base64').replace(/(.{76})/g, '$1\r\n')
  const subject = fileName.replace(/[\r\n]/g, ' ').slice(0, 200)
  const bodyText = `Attached file: ${fileName}`

  const headers = [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '',
  ].join('\r\n')

  const body = [
    `--${boundary}`,
    'Content-Type: text/plain; charset=UTF-8',
    'Content-Transfer-Encoding: 7bit',
    '',
    bodyText,
    `--${boundary}`,
    `Content-Type: ${mimeType}; name="${safeName}"`,
    'Content-Transfer-Encoding: base64',
    `Content-Disposition: attachment; filename="${safeName}"`,
    '',
    attachment,
    `--${boundary}--`,
    '',
  ].join('\r\n')

  return `${headers}\r\n${body}`
}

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

function collectAttachments(
  payload: any,
  acc: Array<{ filename: string; attachmentId: string; mimeType: string; size: number }> = [],
) {
  if (!payload) return acc
  if (payload?.filename && payload?.body?.attachmentId) {
    acc.push({
      filename: payload.filename,
      attachmentId: payload.body.attachmentId,
      mimeType: payload.mimeType ?? 'application/octet-stream',
      size: Number(payload.body.size ?? 0),
    })
  }
  for (const p of payload?.parts ?? []) collectAttachments(p, acc)
  return acc
}

function googleProvider(gmail: any, email: string | null): MailProvider {
  return {
    kind: 'google',
    email,
    async sendFile({ to, filename, mimeType, content }) {
      const raw = buildRawEmail({ from: email ?? 'me', to, fileName: filename, mimeType, fileContent: content })
      await gmail.users.messages.send({ userId: 'me', requestBody: { raw: base64Url(raw) } })
    },
    async listResponses(recipient) {
      const processedLabelId = await ensureLabel(gmail, PROCESSED_LABEL)
      const q = `from:${recipient} has:attachment${processedLabelId ? ` -label:${PROCESSED_LABEL}` : ''}`
      const msgList = await gmail.users.messages.list({ userId: 'me', q, maxResults: 100 })
      const messages = msgList?.data?.messages ?? []
      const attachments: MailAttachment[] = []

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
        } catch {}
      }

      return { messages: messages.length, attachments }
    },
    async getAttachment(messageId, attachmentId) {
      const res = await gmail.users.messages.attachments.get({ userId: 'me', messageId, id: attachmentId })
      const data = res?.data?.data
      if (!data) throw new Error('Empty attachment data')
      return Buffer.from(data.replace(/-/g, '+').replace(/_/g, '/'), 'base64')
    },
    async markProcessed(items) {
      const processedLabelId = await ensureLabel(gmail, PROCESSED_LABEL)
      let marked = 0
      for (const item of items) {
        if (!processedLabelId) continue
        try {
          await gmail.users.messages.modify({
            userId: 'me',
            id: item.messageId,
            requestBody: { addLabelIds: [processedLabelId] },
          })
          marked += 1
        } catch {}
      }
      return marked
    },
  }
}

function microsoftProvider(accessToken: string, email: string | null): MailProvider {
  return {
    kind: 'microsoft',
    email,
    async sendFile({ to, filename, mimeType, content }) {
      await sendGraphMail(accessToken, { to, filename, mimeType, content })
    },
    async listResponses(recipient) {
      return listGraphResponses(accessToken, recipient)
    },
    async getAttachment(messageId, attachmentId) {
      return getGraphAttachment(accessToken, messageId, attachmentId)
    },
    async markProcessed(items) {
      return markGraphProcessed(accessToken, items.map((i) => i.messageId))
    },
  }
}

export async function resolveProvider(userId: string): Promise<{
  provider: MailProvider | null
  error: string | null
  needsReconnect: boolean
  kind: ProviderKind | null
}> {
  const googleRes = await getAuthorizedClient(userId)
  if (googleRes.oauth2) {
    const gmail = google.gmail({ version: 'v1', auth: googleRes.oauth2 })
    return {
      provider: googleProvider(gmail, googleRes.account?.googleEmail ?? null),
      error: null,
      needsReconnect: false,
      kind: 'google',
    }
  }

  const msRes = await getMicrosoftAuthorizedClient(userId)
  if (msRes.accessToken) {
    return {
      provider: microsoftProvider(msRes.accessToken, msRes.account?.msEmail ?? null),
      error: null,
      needsReconnect: false,
      kind: 'microsoft',
    }
  }

  const googleUsable = googleConfigured()
  const msUsable = microsoftConfigured()

  if (googleUsable && msUsable) {
    return {
      provider: null,
      error: 'No mail account connected. Connect Google or Microsoft to continue.',
      needsReconnect: true,
      kind: null,
    }
  }
  if (!googleUsable && msUsable) {
    return { provider: null, error: msRes.error, needsReconnect: msRes.needsReconnect, kind: null }
  }
  return { provider: null, error: googleRes.error, needsReconnect: googleRes.needsReconnect, kind: null }
}
