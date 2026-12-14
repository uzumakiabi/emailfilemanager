import { google } from 'googleapis'
import { prisma } from './db'

export const GOOGLE_SCOPES = [
  'https://www.googleapis.com/auth/gmail.send',
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'openid',
  'email',
  'profile',
]

export function getOAuthClient() {
  if (!googleConfigured()) return null
  const clientId = process.env.GOOGLE_CLIENT_ID!
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!
  const baseUrl = process.env.NEXTAUTH_URL!
  const redirectUri = `${baseUrl.replace(/\/$/, '')}/api/google/callback`
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri)
}

export function googleConfigured(): boolean {
  const id = process.env.GOOGLE_CLIENT_ID ?? ''
  const secret = process.env.GOOGLE_CLIENT_SECRET ?? ''
  const url = process.env.NEXTAUTH_URL ?? ''
  const isPlaceholder = (v: string) => !v || v.startsWith('REPLACE_WITH_')
  return !isPlaceholder(id) && !isPlaceholder(secret) && Boolean(url)
}

export async function getAuthorizedClient(userId: string) {
  const oauth2 = getOAuthClient()
  if (!oauth2) return { oauth2: null, account: null, error: 'Google OAuth is not configured. Please set GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET.' as string | null, needsReconnect: false }
  const account = await prisma.googleAccount.findUnique({ where: { userId } })
  if (!account?.refreshToken) {
    return { oauth2: null, account: null, error: 'Google account is not connected. Click "Connect Google" to authorize.', needsReconnect: true }
  }
  oauth2.setCredentials({
    access_token: account.accessToken ?? undefined,
    refresh_token: account.refreshToken,
    expiry_date: account.tokenExpiry ? account.tokenExpiry.getTime() : undefined,
  })

  // Refresh if expired
  try {
    const needsRefresh = !account.tokenExpiry || account.tokenExpiry.getTime() < Date.now() + 60_000
    if (needsRefresh) {
      const { credentials } = await oauth2.refreshAccessToken()
      await prisma.googleAccount.update({
        where: { userId },
        data: {
          accessToken: credentials.access_token ?? account.accessToken,
          tokenExpiry: credentials.expiry_date ? new Date(credentials.expiry_date) : account.tokenExpiry,
          needsReconnect: false,
        },
      })
      oauth2.setCredentials(credentials)
    }
  } catch (e: any) {
    const message = String(e?.message ?? '')
    const revoked = /invalid_grant|invalid_request|token has been expired or revoked/i.test(message)
    if (revoked) {
      await prisma.googleAccount.update({ where: { userId }, data: { needsReconnect: true } }).catch(() => {})
      return {
        oauth2: null,
        account,
        error: 'Google access expired or was revoked. Click "Reconnect Google" to authorize again.',
        needsReconnect: true,
      }
    }
    return { oauth2: null, account, error: `Failed to refresh Google access token: ${message || 'unknown error'}`, needsReconnect: false }
  }

  return { oauth2, account, error: null, needsReconnect: false }
}
