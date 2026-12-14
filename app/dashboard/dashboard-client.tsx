'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Send, Inbox, Link2, Unlink, CheckCircle2, XCircle, Loader2, RefreshCcw,
  AtSign, FileText, Activity, Trash2, AlertTriangle, UploadCloud, X,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveAttachments, supportsSavePicker } from '@/lib/save-files'
import DownloadDialog from '@/components/download-dialog'

type Settings = { recipientEmail: string }
type GoogleStatus = { configured: boolean; connected: boolean; googleEmail: string | null }
type ActivityLog = {
  id: string
  action: string
  fileName: string | null
  recipient: string | null
  sender: string | null
  status: string
  message: string | null
  createdAt: string
}
type Attachment = {
  messageId: string
  attachmentId: string
  filename: string
  mimeType: string
  size: number
  subject: string
}

const MAX_FILE_BYTES = 18 * 1024 * 1024
const MAX_FILES = 20

function formatSize(bytes: number): string {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

export default function DashboardClient({ initialSettings, googleStatus: initialStatus }: { initialSettings: Settings; googleStatus: GoogleStatus }) {
  const [settings] = useState<Settings>(initialSettings)
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus>(initialStatus)
  const [sending, setSending] = useState(false)
  const [checking, setChecking] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [statusText, setStatusText] = useState<string>('')
  const [logs, setLogs] = useState<ActivityLog[]>([])
  const [logsLoading, setLogsLoading] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [dragging, setDragging] = useState(false)
  const [pickerSupported, setPickerSupported] = useState(true)
  const inputRef = useRef<HTMLInputElement | null>(null)
  const searchParams = useSearchParams()
  const router = useRouter()

  useEffect(() => {
    setPickerSupported(supportsSavePicker())
  }, [])

  const refreshStatus = useCallback(async () => {
    try {
      const r = await fetch('/api/google/status', { cache: 'no-store' })
      const d = await r.json().catch(() => ({}))
      if (r.ok) setGoogleStatus({ configured: Boolean(d?.configured), connected: Boolean(d?.connected), googleEmail: d?.googleEmail ?? null })
    } catch {}
  }, [])

  const refreshLogs = useCallback(async () => {
    setLogsLoading(true)
    try {
      const r = await fetch('/api/activity?take=100', { cache: 'no-store' })
      const d = await r.json().catch(() => ({}))
      if (r.ok) setLogs(Array.isArray(d?.logs) ? d.logs : [])
    } finally {
      setLogsLoading(false)
    }
  }, [])

  useEffect(() => {
    refreshLogs()
  }, [refreshLogs])

  // Handle OAuth redirect feedback
  useEffect(() => {
    const googleParam = searchParams?.get?.('google')
    if (googleParam === 'connected') {
      toast.success('Google account connected')
      refreshStatus()
      router.replace('/dashboard')
    } else if (googleParam === 'error') {
      const msg = searchParams?.get?.('msg') ?? 'Authorization failed'
      toast.error(`Google connection error: ${msg}`)
      router.replace('/dashboard')
    }
  }, [searchParams, router, refreshStatus])

  const connectGoogle = async () => {
    setConnecting(true)
    try {
      const r = await fetch('/api/google/connect')
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.url) {
        toast.error(d?.error ?? 'Could not start Google sign-in')
        return
      }
      window.location.href = d.url
    } catch {
      toast.error('Network error')
    } finally {
      setConnecting(false)
    }
  }

  const disconnectGoogle = async () => {
    try {
      const r = await fetch('/api/google/disconnect', { method: 'POST' })
      if (r.ok) {
        toast.success('Google disconnected')
        refreshStatus()
      }
    } catch {
      toast.error('Failed to disconnect')
    }
  }

  const addFiles = (incoming: FileList | File[] | null) => {
    if (!incoming) return
    const list = Array.from(incoming)
    if (list.length === 0) return

    const tooBig = list.filter((f) => f.size > MAX_FILE_BYTES)
    if (tooBig.length > 0) {
      toast.error(`${tooBig.map((f) => f.name).join(', ')} over the ${MAX_FILE_BYTES / 1024 / 1024} MB limit`)
    }

    const seen = new Set(files.map((f) => `${f.name}:${f.size}:${f.lastModified}`))
    const merged = [...files]
    for (const f of list) {
      if (f.size > MAX_FILE_BYTES) continue
      const key = `${f.name}:${f.size}:${f.lastModified}`
      if (seen.has(key)) continue
      seen.add(key)
      merged.push(f)
    }

    if (merged.length > MAX_FILES) {
      toast.error(`Maximum ${MAX_FILES} files per send`)
      setFiles(merged.slice(0, MAX_FILES))
      return
    }
    setFiles(merged)
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const totalSize = useMemo(() => files.reduce((sum, f) => sum + f.size, 0), [files])

  const handleSend = async () => {
    if (!googleStatus.connected) {
      toast.error('Connect your Google account first')
      return
    }
    if (files.length === 0) {
      toast.error('Choose at least one file')
      return
    }
    setSending(true)
    setStatusText(`Sending ${files.length} file(s) to ${settings.recipientEmail}...`)
    try {
      const form = new FormData()
      for (const f of files) form.append('files', f)

      const r = await fetch('/api/send-files', { method: 'POST', body: form })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        toast.error(d?.error ?? 'Send failed')
        setStatusText('')
        return
      }

      const failedNames = new Set<string>(
        (Array.isArray(d?.results) ? d.results : []).filter((x: any) => !x?.ok).map((x: any) => x?.name),
      )
      setFiles((prev) => prev.filter((f) => failedNames.has(f.name)))

      if ((d?.sent ?? 0) > 0) {
        toast.success(`Sent ${d?.sent ?? 0} of ${d?.total ?? 0} file(s)${d?.failed ? `, ${d.failed} failed` : ''}`)
      } else {
        toast.error(`Nothing was sent${d?.failed ? ` (${d.failed} failed)` : ''}`)
      }
      setStatusText(`Done. Sent ${d?.sent ?? 0} · Failed ${d?.failed ?? 0}`)
      refreshLogs()
    } catch (e: any) {
      toast.error(e?.message ?? 'Network error')
      setStatusText('')
    } finally {
      setSending(false)
    }
  }

  const handleCheck = async () => {
    if (!googleStatus.connected) {
      toast.error('Connect your Google account first')
      return
    }
    setChecking(true)
    setStatusText(`Checking Gmail for new responses from ${settings.recipientEmail}...`)
    try {
      const r = await fetch('/api/check-responses', { method: 'POST' })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        toast.error(d?.error ?? 'Check failed')
        setStatusText('')
        return
      }

      const attachments: Attachment[] = Array.isArray(d?.attachments) ? d.attachments : []
      if (attachments.length === 0) {
        toast.info('No new emails with attachments')
        setStatusText(`Done. Emails ${d?.messages ?? 0} · No attachments found`)
        refreshLogs()
        return
      }

      setStatusText(`Found ${attachments.length} attachment(s). Choose where to save them...`)

      const items = attachments.map((a) => ({
        filename: a.filename,
        mimeType: a.mimeType,
        url: `/api/check-responses/attachment?messageId=${encodeURIComponent(a.messageId)}&attachmentId=${encodeURIComponent(a.attachmentId)}&filename=${encodeURIComponent(a.filename)}`,
      }))

      const results = await saveAttachments(items)
      const saved = results.filter((x) => x.outcome === 'saved').length
      const cancelled = results.filter((x) => x.outcome === 'cancelled').length
      const failed = results.filter((x) => x.outcome === 'failed').length

      // Only mark a message processed when every one of its attachments was saved
      const perMessage = new Map<string, { subject: string; total: number; saved: string[] }>()
      attachments.forEach((a, i) => {
        const entry = perMessage.get(a.messageId) ?? { subject: a.subject, total: 0, saved: [] }
        entry.total += 1
        if (results[i]?.outcome === 'saved') entry.saved.push(results[i].filename)
        perMessage.set(a.messageId, entry)
      })
      const markItems = Array.from(perMessage.entries())
        .filter(([, e]) => e.total > 0 && e.saved.length === e.total)
        .map(([messageId, e]) => ({ messageId, filenames: e.saved, subject: e.subject }))

      if (markItems.length > 0) {
        await fetch('/api/check-responses/mark', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ items: markItems }),
        }).catch(() => {})
      }

      if (saved > 0) toast.success(`Saved ${saved} file(s) to your computer`)
      if (cancelled > 0) toast.info(`${cancelled} file(s) not saved (dialog cancelled)`)
      if (failed > 0) toast.error(`${failed} file(s) could not be saved`)

      setStatusText(`Done. Saved ${saved} · Cancelled ${cancelled} · Failed ${failed}`)
      refreshLogs()
    } catch (e: any) {
      toast.error(e?.message ?? 'Network error')
      setStatusText('')
    } finally {
      setChecking(false)
    }
  }

  const clearLogs = async () => {
    if (!confirm('Clear all activity logs?')) return
    try {
      const r = await fetch('/api/activity', { method: 'DELETE' })
      if (r.ok) {
        toast.success('Activity log cleared')
        refreshLogs()
      }
    } catch {}
  }

  const busy = sending || checking

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-3xl font-display font-bold tracking-tight">Dashboard</h1>
          <p className="text-muted-foreground mt-1">Attach files here, mail them, and save the replies straight to your computer.</p>
        </div>
        <DownloadDialog />
      </div>

      {/* Google connection card */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', googleStatus.connected ? 'bg-emerald-500/10' : 'bg-amber-500/10')}>
                {googleStatus.connected ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-amber-600" />}
              </div>
              <div>
                <CardTitle className="text-lg">Google account</CardTitle>
                <CardDescription>
                  {googleStatus.connected ? (
                    <>Connected as <span className="font-medium text-foreground">{googleStatus.googleEmail ?? 'Google user'}</span></>
                  ) : googleStatus.configured ? (
                    'Authorize Gmail access to start.'
                  ) : (
                    'Google OAuth is not configured on the server yet.'
                  )}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {googleStatus.connected ? (
                <Button variant="outline" size="sm" onClick={disconnectGoogle}>
                  <Unlink className="w-4 h-4" /> Disconnect
                </Button>
              ) : (
                <Button size="sm" onClick={connectGoogle} disabled={connecting || !googleStatus.configured}>
                  {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                  Connect Google
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        {!googleStatus.configured && (
          <CardContent>
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-sm text-amber-900 dark:text-amber-200">
              Ask an administrator to set <code className="font-mono">GOOGLE_CLIENT_ID</code> and <code className="font-mono">GOOGLE_CLIENT_SECRET</code> in the project environment. Once set, Connect Google will be enabled.
            </div>
          </CardContent>
        )}
      </Card>

      {/* Config summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard icon={<AtSign className="w-5 h-5" />} label="Recipient email" value={settings.recipientEmail} />
      </div>

      {/* Send */}
      <Card variant="interactive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Send className="w-5 h-5" /></div>
            <div>
              <CardTitle>Send Files</CardTitle>
              <CardDescription>Attach files from this computer and send each one to {settings.recipientEmail}.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div
            role="button"
            tabIndex={0}
            onClick={() => inputRef.current?.click()}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') inputRef.current?.click() }}
            onDragOver={(e) => { e.preventDefault(); setDragging(true) }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => { e.preventDefault(); setDragging(false); addFiles(e.dataTransfer?.files ?? null) }}
            className={cn(
              'rounded-lg border-2 border-dashed p-6 text-center cursor-pointer transition-colors',
              dragging ? 'border-primary bg-primary/5' : 'border-border hover:border-primary/50',
            )}
          >
            <UploadCloud className={cn('w-8 h-8 mx-auto mb-2', dragging ? 'text-primary' : 'text-muted-foreground')} />
            <p className="text-sm font-medium">Drag &amp; drop files here, or click to choose</p>
            <p className="text-xs text-muted-foreground mt-1">Up to {MAX_FILES} files, {MAX_FILE_BYTES / 1024 / 1024} MB each</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
          />

          {files.length > 0 && (
            <ul className="divide-y rounded-md border">
              {files.map((f, i) => (
                <li key={`${f.name}-${f.size}-${i}`} className="flex items-center gap-3 px-3 py-2">
                  <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm truncate flex-1" title={f.name}>{f.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{formatSize(f.size)}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeFile(i)} disabled={sending} aria-label={`Remove ${f.name}`}>
                    <X className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <Button onClick={handleSend} disabled={busy || !googleStatus.connected || files.length === 0}>
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? 'Sending...' : files.length > 0 ? `Send ${files.length} file(s)` : 'Send Files'}
            </Button>
            {files.length > 0 && (
              <Button variant="outline" onClick={() => setFiles([])} disabled={busy}>
                <Trash2 className="w-4 h-4" /> Clear
              </Button>
            )}
            {files.length > 0 && (
              <span className="text-xs text-muted-foreground">{formatSize(totalSize)} total</span>
            )}
          </div>
          <p className="text-xs text-muted-foreground">One email per file, no subject, no body.</p>
        </CardContent>
      </Card>

      {/* Check */}
      <Card variant="interactive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center"><Inbox className="w-5 h-5" /></div>
            <div>
              <CardTitle>Check for Responses</CardTitle>
              <CardDescription>Download attachments from new emails sent by {settings.recipientEmail} straight to this computer.</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" size="lg" variant="secondary" onClick={handleCheck} disabled={busy || !googleStatus.connected}>
            {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Inbox className="w-4 h-4" />}
            {checking ? 'Checking...' : 'Check for Responses'}
          </Button>
          <p className="text-xs text-muted-foreground">
            You will be asked where to save the files. Processed messages are labeled so they won&apos;t be offered again.
          </p>
          {!pickerSupported && (
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-xs text-amber-900 dark:text-amber-200">
              This browser has no save dialog. Files will go to your default Downloads folder. Use Chrome or Edge to choose the location.
            </div>
          )}
        </CardContent>
      </Card>

      {statusText && (
        <div className="rounded-md bg-primary/5 border border-primary/10 text-primary-foreground px-4 py-3 text-sm flex items-center gap-2">
          {busy ? <Loader2 className="w-4 h-4 animate-spin text-primary" /> : <CheckCircle2 className="w-4 h-4 text-emerald-600" />}
          <span className="text-foreground">{statusText}</span>
        </div>
      )}

      {/* Activity log */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-500/10 flex items-center justify-center"><Activity className="w-5 h-5" /></div>
              <div>
                <CardTitle>Activity log</CardTitle>
                <CardDescription>Last 100 sent and received items</CardDescription>
              </div>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={refreshLogs} disabled={logsLoading}>
                {logsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
                Refresh
              </Button>
              <Button variant="ghost" size="sm" onClick={clearLogs} disabled={logs.length === 0}>
                <Trash2 className="w-4 h-4" /> Clear
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ActivityList logs={logs} loading={logsLoading} />
        </CardContent>
      </Card>
    </div>
  )
}

function InfoCard({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="font-medium truncate" title={value}>{value}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityList({ logs, loading }: { logs: ActivityLog[]; loading: boolean }) {
  if (loading && logs.length === 0) {
    return <div className="py-8 text-center text-sm text-muted-foreground flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> Loading...</div>
  }
  if (logs.length === 0) {
    return <div className="py-10 text-center text-sm text-muted-foreground">No activity yet. Attach files and click "Send Files", or click "Check for Responses" to get started.</div>
  }
  return (
    <ul className="divide-y">
      {logs.map((log) => {
        const ok = log.status === 'SUCCESS'
        const isSend = log.action === 'SEND_FILE'
        const isRecv = log.action === 'RECEIVE_FILE'
        const accent = isSend ? 'bg-primary/10 text-primary' : isRecv ? 'bg-emerald-500/10 text-emerald-600' : 'bg-slate-500/10 text-slate-600'
        const Icon = isSend ? Send : isRecv ? Inbox : Activity
        return (
          <li key={log.id} className="py-3 flex items-start gap-3">
            <div className={cn('w-9 h-9 rounded-lg flex items-center justify-center shrink-0', accent)}>
              <Icon className="w-4 h-4" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-medium text-sm truncate">{log.fileName ?? (isSend ? 'File' : isRecv ? 'Message' : log.action)}</span>
                <Badge variant={ok ? 'default' : 'destructive'} className={ok ? 'bg-emerald-500 hover:bg-emerald-500' : undefined}>
                  {ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {log.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {isSend ? `→ ${log.recipient ?? ''}` : isRecv ? `← ${log.sender ?? ''}` : ''}
                </span>
              </div>
              {log.message && <div className="text-xs text-muted-foreground mt-0.5 truncate">{log.message}</div>}
              <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{new Date(log.createdAt).toLocaleString()}</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
