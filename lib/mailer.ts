import { google } from 'googleapis'
import { getAuthorizedClient } from './google'
import { getMicrosoftAuthorizedClient, sendGraphMail } from './microsoft'
import { prisma } from './db'

function base64Url(input: string): string {
  return Buffer.from(input, 'utf8')
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '')
}

function buildMime(to: string, from: string, subject: string, text: string): string {
  return [
    `From: ${from}`,
    `To: ${to}`,
    `Subject: ${subject}`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset="UTF-8"',
    '',
    text,
  ].join('\r\n')
}

export type MailResult = { ok: true; via: 'google' | 'microsoft' } | { ok: false; error: string }

/**
 * Sends a plain-text email through the user's own connected mailbox.
 * The app has no SMTP transport, so delivery reuses the Gmail or Microsoft
 * Graph authorization that the user already granted.
 */
export async function sendMailAsUser(
  userId: string,
  params: { to: string; subject: string; text: string },
): Promise<MailResult> {
  const { to, subject, text } = params

  const googleAuth = await getAuthorizedClient(userId).catch(() => null)
  if (googleAuth?.oauth2) {
    try {
      const gmail = google.gmail({ version: 'v1', auth: googleAuth.oauth2 })
      const from = googleAuth.account?.googleEmail ?? to
      const raw = base64Url(buildMime(to, from, subject, text))
      await gmail.users.messages.send({ userId: 'me', requestBody: { raw } })
      return { ok: true, via: 'google' }
    } catch (e: any) {
      // fall through to Microsoft
    }
  }

  try {
    const ms = await getMicrosoftAuthorizedClient(userId)
    if (ms?.accessToken) {
      const from = ms.account?.msEmail ?? to
      const raw = buildMime(to, from, subject, text)
      await sendGraphMail(ms.accessToken, {
        to,
        filename: 'message.txt',
        mimeType: 'text/plain',
        content: Buffer.from(raw, 'utf8'),
      })
      return { ok: true, via: 'microsoft' }
    }
  } catch {
    // fall through
  }

  return {
    ok: false,
    error:
      'No connected mailbox is available to deliver this email. Connect Gmail or Microsoft in the app first, or contact support.',
  }
}

export async function userHasMailbox(userId: string): Promise<boolean> {
  const [g, m] = await Promise.all([
    prisma.googleAccount.findUnique({ where: { userId }, select: { refreshToken: true } }),
    prisma.microsoftAccount.findUnique({ where: { userId }, select: { refreshToken: true } }),
  ])
  return Boolean(g?.refreshToken || m?.refreshToken)
}
