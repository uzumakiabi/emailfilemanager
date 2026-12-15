import { prisma } from './db'

const TENANT = process.env.MICROSOFT_TENANT_ID || 'common'
const AUTH_BASE = `https://login.microsoftonline.com/${TENANT}/oauth2/v2.0`
const GRAPH = 'https://graph.microsoft.com/v1.0'
const SIMPLE_SEND_LIMIT = 3 * 1024 * 1024
const UPLOAD_CHUNK = 320 * 1024 * 10

export const PROCESSED_CATEGORY = 'EFM-Processed'

export const MICROSOFT_SCOPES = [
  'offline_access',
  'openid',
  'email',
  'profile',
  'https://graph.microsoft.com/Mail.Send',
  'https://graph.microsoft.com/Mail.Read',
]

function isPlaceholder(v: string): boolean {
  return !v || v.startsWith('REPLACE_WITH_')
}

export function microsoftConfigured(): boolean {
  return (
    !isPlaceholder(process.env.MICROSOFT_CLIENT_ID ?? '') &&
    !isPlaceholder(process.env.MICROSOFT_CLIENT_SECRET ?? '') &&
    Boolean(process.env.NEXTAUTH_URL)
  )
}

function redirectUri(): string {
  const base = (process.env.NEXTAUTH_URL ?? '').replace(/\/$/, '')
  return `${base}/api/microsoft/callback`
}

export function getMicrosoftAuthUrl(state: string): string {
  const params = new URLSearchParams({
    client_id: process.env.MICROSOFT_CLIENT_ID!,
    response_type: 'code',
    redirect_uri: redirectUri(),
    response_mode: 'query',
    scope: MICROSOFT_SCOPES.join(' '),
    state,
    prompt: 'select_account',
  })
  return `${AUTH_BASE}/authorize?${params.toString()}`
}

type TokenResponse = { access_token: string; refresh_token?: string; expires_in?: number; scope?: string }

async function tokenRequest(body: Record<string, string>): Promise<TokenResponse> {
  const res = await fetch(`${AUTH_BASE}/token`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams(body).toString(),
  })
  const data: any = await res.json().catch(() => ({}))
  if (!res.ok) {
    throw new Error(data?.error_description || data?.error || `Microsoft token request failed (${res.status})`)
  }
  return data as TokenResponse
}

export async function exchangeMicrosoftCode(code: string): Promise<TokenResponse> {
  return tokenRequest({
    client_id: process.env.MICROSOFT_CLIENT_ID!,
    client_secret: process.env.MICROSOFT_CLIENT_SECRET!,
    grant_type: 'authorization_code',
    code,
    redirect_uri: redirectUri(),
    scope: MICROSOFT_SCOPES.join(' '),
  })
}

async function refreshMicrosoftToken(refreshToken: string): Promise<TokenResponse> {
  return tokenRequest({
    client_id: process.env.MICROSOFT_CLIENT_ID!,
    client_secret: process.env.MICROSOFT_CLIENT_SECRET!,
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
    scope: MICROSOFT_SCOPES.join(' '),
  })
}

export async function getMicrosoftProfile(accessToken: string): Promise<{ email: string | null; name: string | null }> {
  try {
    const res = await fetch(`${GRAPH}/me?$select=mail,userPrincipalName,displayName`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!res.ok) return { email: null, name: null }
    const d: any = await res.json()
    return { email: d?.mail || d?.userPrincipalName || null, name: d?.displayName || null }
  } catch {
    return { email: null, name: null }
  }
}

export async function getMicrosoftAuthorizedClient(userId: string) {
  if (!microsoftConfigured()) {
    return {
      accessToken: null,
      account: null,
      error: 'Microsoft OAuth is not configured. Please set MICROSOFT_CLIENT_ID and MICROSOFT_CLIENT_SECRET.',
      needsReconnect: false,
    }
  }
  const account = await prisma.microsoftAccount.findUnique({ where: { userId } })
  if (!account?.refreshToken) {
    return {
      accessToken: null,
      account: null,
      error: 'Microsoft account is not connected. Click "Connect Microsoft" to authorize.',
      needsReconnect: true,
    }
  }

  const expired = !account.tokenExpiry || account.tokenExpiry.getTime() < Date.now() + 60_000
  if (!expired && account.accessToken) {
    return { accessToken: account.accessToken, account, error: null, needsReconnect: false }
  }

  try {
    const t = await refreshMicrosoftToken(account.refreshToken)
    const expiry = t.expires_in ? new Date(Date.now() + t.expires_in * 1000) : account.tokenExpiry
    await prisma.microsoftAccount.update({
      where: { userId },
      data: {
        accessToken: t.access_token,
        ...(t.refresh_token ? { refreshToken: t.refresh_token } : {}),
        tokenExpiry: expiry,
        needsReconnect: false,
      },
    })
    return { accessToken: t.access_token, account, error: null, needsReconnect: false }
  } catch (e: any) {
    const message = String(e?.message ?? '')
    const revoked = /invalid_grant|AADSTS70008|AADSTS50173|AADSTS700082|expired|revoked/i.test(message)
    if (revoked) {
      await prisma.microsoftAccount.update({ where: { userId }, data: { needsReconnect: true } }).catch(() => {})
      return {
        accessToken: null,
        account,
        error: 'Microsoft access expired or was revoked. Click "Reconnect Microsoft" to authorize again.',
        needsReconnect: true,
      }
    }
    return {
      accessToken: null,
      account,
      error: `Failed to refresh Microsoft token: ${message || 'unknown error'}`,
      needsReconnect: false,
    }
  }
}

async function graphError(res: Response): Promise<string> {
  let detail = ''
  try {
    const d: any = await res.json()
    detail = d?.error?.message || d?.error_description || ''
  } catch {}
  return detail || `Microsoft Graph request failed (${res.status})`
}

export async function sendGraphMail(
  accessToken: string,
  params: { to: string; filename: string; mimeType: string; content: Buffer },
): Promise<void> {
  const { to, filename, mimeType, content } = params
  const subject = filename.replace(/[\r\n]/g, ' ').slice(0, 200)
  const bodyText = `Attached file: ${filename}`

  if (content.length <= SIMPLE_SEND_LIMIT) {
    const res = await fetch(`${GRAPH}/me/sendMail`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        message: {
          subject,
          body: { contentType: 'Text', content: bodyText },
          toRecipients: [{ emailAddress: { address: to } }],
          attachments: [
            {
              '@odata.type': '#microsoft.graph.fileAttachment',
              name: filename,
              contentType: mimeType,
              contentBytes: content.toString('base64'),
            },
          ],
        },
        saveToSentItems: true,
      }),
    })
    if (!res.ok) throw new Error(await graphError(res))
    return
  }

  const draftRes = await fetch(`${GRAPH}/me/messages`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      subject,
      body: { contentType: 'Text', content: bodyText },
      toRecipients: [{ emailAddress: { address: to } }],
    }),
  })
  if (!draftRes.ok) throw new Error(await graphError(draftRes))
  const draft: any = await draftRes.json()
  const messageId = draft?.id
  if (!messageId) throw new Error('Microsoft Graph did not return a draft id')

  const sessionRes = await fetch(`${GRAPH}/me/messages/${messageId}/attachments/createUploadSession`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      AttachmentItem: { attachmentType: 'file', name: filename, size: content.length, contentType: mimeType },
    }),
  })
  if (!sessionRes.ok) throw new Error(await graphError(sessionRes))
  const session: any = await sessionRes.json()
  const uploadUrl = session?.uploadUrl
  if (!uploadUrl) throw new Error('Microsoft Graph did not return an upload URL')

  for (let start = 0; start < content.length; start += UPLOAD_CHUNK) {
    const end = Math.min(start + UPLOAD_CHUNK, content.length)
    const chunk = content.subarray(start, end)
    const put = await fetch(uploadUrl, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Length': String(chunk.length),
        'Content-Range': `bytes ${start}-${end - 1}/${content.length}`,
      },
      body: new Uint8Array(chunk),
    })
    if (!put.ok) throw new Error(await graphError(put))
  }

  const sendRes = await fetch(`${GRAPH}/me/messages/${messageId}/send`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!sendRes.ok) throw new Error(await graphError(sendRes))
}

export type GraphAttachment = {
  messageId: string
  attachmentId: string
  filename: string
  mimeType: string
  size: number
  subject: string
}

export async function listGraphResponses(
  accessToken: string,
  recipient: string,
): Promise<{ messages: number; attachments: GraphAttachment[] }> {
  const filter = `from/emailAddress/address eq '${recipient.replace(/'/g, "''")}' and hasAttachments eq true`
  const url = `${GRAPH}/me/mailFolders/inbox/messages?$filter=${encodeURIComponent(filter)}&$select=id,subject,categories&$top=50`
  const res = await fetch(url, { headers: { Authorization: `Bearer ${accessToken}` } })
  if (!res.ok) throw new Error(await graphError(res))
  const data: any = await res.json()
  const messages: any[] = Array.isArray(data?.value) ? data.value : []

  const attachments: GraphAttachment[] = []
  for (const m of messages) {
    const categories: string[] = Array.isArray(m?.categories) ? m.categories : []
    if (categories.includes(PROCESSED_CATEGORY)) continue

    const attRes = await fetch(`${GRAPH}/me/messages/${m.id}/attachments?$select=id,name,contentType,size`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!attRes.ok) continue
    const attData: any = await attRes.json()
    for (const a of Array.isArray(attData?.value) ? attData.value : []) {
      attachments.push({
        messageId: m.id,
        attachmentId: a.id,
        filename: a.name || `attachment-${m.id}`,
        mimeType: a.contentType || 'application/octet-stream',
        size: Number(a.size ?? 0),
        subject: m.subject || '(no subject)',
      })
    }
  }

  return { messages: messages.length, attachments }
}

export async function getGraphAttachment(accessToken: string, messageId: string, attachmentId: string): Promise<Buffer> {
  const res = await fetch(`${GRAPH}/me/messages/${messageId}/attachments/${attachmentId}`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!res.ok) throw new Error(await graphError(res))
  const d: any = await res.json()
  if (!d?.contentBytes) throw new Error('Attachment has no content')
  return Buffer.from(d.contentBytes, 'base64')
}

export async function markGraphProcessed(accessToken: string, messageIds: string[]): Promise<number> {
  let marked = 0
  for (const id of messageIds) {
    const getRes = await fetch(`${GRAPH}/me/messages/${id}?$select=categories`, {
      headers: { Authorization: `Bearer ${accessToken}` },
    })
    if (!getRes.ok) continue
    const d: any = await getRes.json()
    const categories = new Set<string>(Array.isArray(d?.categories) ? d.categories : [])
    categories.add(PROCESSED_CATEGORY)

    const patch = await fetch(`${GRAPH}/me/messages/${id}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ categories: Array.from(categories) }),
    })
    if (patch.ok) marked += 1
  }
  return marked
}
