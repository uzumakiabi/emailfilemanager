'use client'

import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'
import {
  Send, Inbox, Link2, Unlink, CheckCircle2, XCircle, Loader2, RefreshCcw,
  AtSign, FileText, Activity, Trash2, AlertTriangle, UploadCloud, X, Timer, Gauge, UserRoundCog,
} from 'lucide-react'
import { cn } from '@/lib/utils'
import { saveAttachments, supportsSavePicker } from '@/lib/save-files'
import { getDictionary, type Dict, type Locale } from '@/lib/i18n'

type Settings = { recipientEmail: string; sendDelayMs: number; dailySendCap: number }
type Usage = { cap: number; used: number; remaining: number }
type GoogleStatus = { configured: boolean; connected: boolean; googleEmail: string | null; needsReconnect: boolean }
type MicrosoftStatus = { configured: boolean; connected: boolean; msEmail: string | null; needsReconnect: boolean }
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
const MAX_FILES = 100
const BATCH_MAX_FILES = 10
const BATCH_MAX_BYTES = 20 * 1024 * 1024

function formatSize(bytes: number): string {
  if (!bytes) return '0 B'
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

function makeBatches(files: File[]): File[][] {
  const batches: File[][] = []
  let current: File[] = []
  let bytes = 0
  for (const f of files) {
    const wouldExceed = current.length >= BATCH_MAX_FILES || (bytes + f.size > BATCH_MAX_BYTES && current.length > 0)
    if (wouldExceed) {
      batches.push(current)
      current = []
      bytes = 0
    }
    current.push(f)
    bytes += f.size
  }
  if (current.length > 0) batches.push(current)
  return batches
}

export default function DashboardClient({ initialSettings, initialUsage, googleStatus: initialStatus, microsoftStatus: initialMicrosoftStatus, locale, access }: { initialSettings: Settings; initialUsage: Usage; googleStatus: GoogleStatus; microsoftStatus: MicrosoftStatus; locale: Locale; access: { status: 'trialing' | 'active' | 'expired'; daysLeft: number } }) {
  const dict = getDictionary(locale)
  const [providerDialogOpen, setProviderDialogOpen] = useState(false)
  const [settings] = useState<Settings>(initialSettings)
  const [usage, setUsage] = useState<Usage>(initialUsage)
  const [googleStatus, setGoogleStatus] = useState<GoogleStatus>(initialStatus)
  const [microsoftStatus, setMicrosoftStatus] = useState<MicrosoftStatus>(initialMicrosoftStatus)
  const [sending, setSending] = useState(false)
  const [checking, setChecking] = useState(false)
  const [connecting, setConnecting] = useState(false)
  const [statusText, setStatusText] = useState<string>('')
  const [progress, setProgress] = useState<{ batch: number; totalBatches: number; sent: number; failed: number; total: number } | null>(null)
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
      const [g, m] = await Promise.all([
        fetch('/api/google/status', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
        fetch('/api/microsoft/status', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      ])
      if (g) {
        setGoogleStatus({
          configured: Boolean(g?.configured),
          connected: Boolean(g?.connected),
          googleEmail: g?.googleEmail ?? null,
          needsReconnect: Boolean(g?.needsReconnect),
        })
      }
      if (m) {
        setMicrosoftStatus({
          configured: Boolean(m?.configured),
          connected: Boolean(m?.connected),
          msEmail: m?.msEmail ?? null,
          needsReconnect: Boolean(m?.needsReconnect),
        })
      }
    } catch {}
  }, [])

  const refreshUsage = useCallback(async () => {
    try {
      const r = await fetch('/api/usage', { cache: 'no-store' })
      const d = await r.json().catch(() => null)
      if (r.ok && d && typeof d.cap === 'number') {
        setUsage({
          cap: Number(d.cap),
          used: Number(d.used ?? 0),
          remaining: Number(d.remaining ?? 0),
        })
      }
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
    const microsoftParam = searchParams?.get?.('microsoft')
    if (googleParam === 'connected') {
      toast.success(dict.dashboard.toasts.googleConnected)
      refreshStatus()
      router.replace('/dashboard')
    } else if (googleParam === 'error') {
      const msg = searchParams?.get?.('msg') ?? dict.dashboard.toasts.authFailed
      toast.error(dict.dashboard.toasts.googleConnError(msg))
      router.replace('/dashboard')
    } else if (microsoftParam === 'connected') {
      toast.success(dict.dashboard.toasts.microsoftConnected)
      refreshStatus()
      router.replace('/dashboard')
    } else if (microsoftParam === 'error') {
      const msg = searchParams?.get?.('msg') ?? dict.dashboard.toasts.authFailed
      toast.error(dict.dashboard.toasts.microsoftConnError(msg))
      router.replace('/dashboard')
    }
  }, [searchParams, router, refreshStatus, dict])

  const connectGoogle = async () => {
    setConnecting(true)
    try {
      const r = await fetch('/api/google/connect')
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.url) {
        toast.error(d?.error ?? dict.dashboard.toasts.couldNotStartGoogle)
        return
      }
      window.location.href = d.url
    } catch {
      toast.error(dict.common.networkError)
    } finally {
      setConnecting(false)
    }
  }

  const disconnectGoogle = async () => {
    try {
      const r = await fetch('/api/google/disconnect', { method: 'POST' })
      if (r.ok) {
        toast.success(dict.dashboard.toasts.googleDisconnected)
        refreshStatus()
      }
    } catch {
      toast.error(dict.dashboard.toasts.failedToDisconnect)
    }
  }

  const connectMicrosoft = async () => {
    setConnecting(true)
    try {
      const r = await fetch('/api/microsoft/connect')
      const d = await r.json().catch(() => ({}))
      if (!r.ok || !d?.url) {
        toast.error(d?.error ?? dict.dashboard.toasts.couldNotStartMicrosoft)
        return
      }
      window.location.href = d.url
    } catch {
      toast.error(dict.common.networkError)
    } finally {
      setConnecting(false)
    }
  }

  const disconnectMicrosoft = async () => {
    try {
      const r = await fetch('/api/microsoft/disconnect', { method: 'POST' })
      if (r.ok) {
        toast.success(dict.dashboard.toasts.microsoftDisconnected)
        refreshStatus()
      }
    } catch {
      toast.error(dict.dashboard.toasts.failedToDisconnect)
    }
  }

  const addFiles = (incoming: FileList | File[] | null) => {
    if (!incoming) return
    const list = Array.from(incoming)
    if (list.length === 0) return

    const tooBig = list.filter((f) => f.size > MAX_FILE_BYTES)
    if (tooBig.length > 0) {
      toast.error(dict.dashboard.toasts.tooBig(tooBig.map((f) => f.name).join(', '), MAX_FILE_BYTES / 1024 / 1024))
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
      toast.error(dict.dashboard.toasts.maxFiles(MAX_FILES))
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
    if (!anyConnected) {
      toast.error(dict.dashboard.toasts.connectFirst)
      return
    }
    if (files.length === 0) {
      toast.error(dict.dashboard.toasts.chooseAtLeastOne)
      return
    }

    const batches = makeBatches(files)
    setSending(true)
    setProgress({ batch: 0, totalBatches: batches.length, sent: 0, failed: 0, total: files.length })
    setStatusText(dict.dashboard.toasts.sendingStatus(files.length, batches.length, settings.recipientEmail))

    let sent = 0
    let failed = 0
    let skipped = 0
    const failedNames = new Set<string>()
    let aborted: string | null = null

    try {
      for (let i = 0; i < batches.length; i += 1) {
        const batch = batches[i]
        setProgress({ batch: i + 1, totalBatches: batches.length, sent, failed, total: files.length })
        setStatusText(dict.dashboard.toasts.sendingBatch(i + 1, batches.length, sent + failed, files.length))

        const form = new FormData()
        for (const f of batch) form.append('files', f)

        const r = await fetch('/api/send-files', { method: 'POST', body: form })
        const d = await r.json().catch(() => ({}))

        if (!r.ok) {
          if (d?.needsReconnect) {
            setGoogleStatus((prev) => ({ ...prev, needsReconnect: true }))
          }
          aborted = d?.error ?? dict.dashboard.toasts.sendFailed(r.status)
          for (const f of batch) failedNames.add(f.name)
          failed += batch.length
          break
        }

        sent += Number(d?.sent ?? 0)
        failed += Number(d?.failed ?? 0)
        skipped += Number(d?.skipped ?? 0)
        for (const item of Array.isArray(d?.results) ? d.results : []) {
          if (!item?.ok) failedNames.add(item?.name)
        }
      }

      setFiles((prev) => prev.filter((f) => failedNames.has(f.name)))

      if (aborted) {
        toast.error(aborted)
        setStatusText(dict.dashboard.toasts.stopped(sent, failed))
      } else if (sent > 0) {
        toast.success(dict.dashboard.toasts.sentSummary(sent, files.length, failed, skipped))
        setStatusText(dict.dashboard.toasts.doneSent(sent, failed, skipped))
      } else {
        toast.error(dict.dashboard.toasts.nothingSent(failed))
        setStatusText(dict.dashboard.toasts.doneZero(failed))
      }
      refreshLogs()
      refreshUsage()
    } catch (e: any) {
      toast.error(e?.message ?? dict.common.networkError)
      setStatusText('')
    } finally {
      setSending(false)
      setProgress(null)
    }
  }

  const handleCheck = async () => {
    if (!anyConnected) {
      toast.error(dict.dashboard.toasts.connectFirst)
      return
    }
    setChecking(true)
    setStatusText(dict.dashboard.toasts.checkingStatus(settings.recipientEmail))
    try {
      const r = await fetch('/api/check-responses', { method: 'POST' })
      const d = await r.json().catch(() => ({}))
      if (!r.ok) {
        if (d?.needsReconnect) setGoogleStatus((prev) => ({ ...prev, needsReconnect: true }))
        toast.error(d?.error ?? dict.dashboard.toasts.checkFailed)
        setStatusText('')
        return
      }

      const attachments: Attachment[] = Array.isArray(d?.attachments) ? d.attachments : []
      if (attachments.length === 0) {
        toast.info(dict.dashboard.toasts.noNewEmails)
        setStatusText(dict.dashboard.toasts.doneEmails(d?.messages ?? 0))
        refreshLogs()
        return
      }

      setStatusText(dict.dashboard.toasts.foundAttachments(attachments.length))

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

      if (saved > 0) toast.success(dict.dashboard.toasts.savedToComputer(saved))
      if (cancelled > 0) toast.info(dict.dashboard.toasts.notSavedCancelled(cancelled))
      if (failed > 0) toast.error(dict.dashboard.toasts.couldNotSave(failed))

      setStatusText(dict.dashboard.toasts.doneSaved(saved, cancelled, failed))
      refreshLogs()
    } catch (e: any) {
      toast.error(e?.message ?? dict.common.networkError)
      setStatusText('')
    } finally {
      setChecking(false)
    }
  }

  const clearLogs = async () => {
    if (!confirm(dict.dashboard.toasts.clearLogsConfirm)) return
    try {
      const r = await fetch('/api/activity', { method: 'DELETE' })
      if (r.ok) {
        toast.success(dict.dashboard.toasts.activityCleared)
        refreshLogs()
        refreshUsage()
      }
    } catch {}
  }

  const busy = sending || checking
  const anyConnected = googleStatus.connected || microsoftStatus.connected
  const anyNeedsReconnect = googleStatus.needsReconnect || microsoftStatus.needsReconnect

  const disconnectCurrent = async () => {
    if (!confirm(dict.mailbox.disconnectConfirm)) return
    if (googleStatus.connected) await disconnectGoogle()
    else if (microsoftStatus.connected) await disconnectMicrosoft()
  }

  const switchProvider = async () => {
    if (!confirm(dict.mailbox.switchConfirm)) return
    if (googleStatus.connected) {
      await disconnectGoogle()
      await connectMicrosoft()
    } else if (microsoftStatus.connected) {
      await disconnectMicrosoft()
      await connectGoogle()
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold tracking-tight">{dict.dashboard.title}</h1>
        <p className="text-muted-foreground mt-1">{dict.dashboard.subtitle}</p>
      </div>

      {access.status === 'trialing' && access.daysLeft <= 7 && (
        <div className="rounded-md bg-primary/5 border border-primary/20 p-4 flex items-start gap-3 flex-wrap">
          <Timer className="w-5 h-5 text-primary shrink-0 mt-0.5" />
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-medium">{dict.access.trialEnding(access.daysLeft)}</p>
          </div>
          <Button size="sm" asChild>
            <a href="/billing">{dict.access.manage}</a>
          </Button>
        </div>
      )}

      {anyNeedsReconnect && (
        <div className="rounded-md bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 p-4 flex items-start gap-3 flex-wrap">
          <AlertTriangle className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div className="flex-1 min-w-[200px]">
            <p className="text-sm font-medium text-red-900 dark:text-red-200">{dict.dashboard.mailAccessExpired}</p>
            <p className="text-xs text-red-800 dark:text-red-300 mt-0.5">
              {dict.dashboard.mailAccessExpiredBody}
            </p>
          </div>
          <div className="flex gap-2">
            {googleStatus.needsReconnect && (
              <Button size="sm" onClick={connectGoogle} disabled={connecting}>
                {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                {dict.dashboard.reconnectGoogle}
              </Button>
            )}
            {microsoftStatus.needsReconnect && (
              <Button size="sm" onClick={connectMicrosoft} disabled={connecting}>
                {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
                {dict.dashboard.reconnectMicrosoft}
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Mailbox connection */}
      <Card>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between gap-4 flex-wrap">
            <div className="flex items-center gap-3">
              <div className={cn('w-10 h-10 rounded-lg flex items-center justify-center', anyConnected ? 'bg-emerald-500/10' : 'bg-amber-500/10')}>
                {anyConnected ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className="w-5 h-5 text-amber-600" />}
              </div>
              <div>
                <CardTitle className="text-lg">{dict.mailbox.title}</CardTitle>
                <CardDescription>
                  {anyConnected ? (
                    <>
                      {dict.dashboard.connectedAs}{' '}
                      <span className="font-medium text-foreground">
                        {(googleStatus.connected ? googleStatus.googleEmail : microsoftStatus.msEmail) ?? dict.dashboard.googleUser}
                      </span>{' '}
                      · {googleStatus.connected ? dict.mailbox.google : dict.mailbox.microsoft}
                    </>
                  ) : (
                    dict.mailbox.noneDesc
                  )}
                </CardDescription>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {anyConnected ? (
                <>
                  <Button variant="outline" size="sm" onClick={switchProvider} disabled={connecting}>
                    {connecting ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserRoundCog className="w-4 h-4" />}
                    {dict.mailbox.switchTo(googleStatus.connected ? dict.mailbox.microsoft : dict.mailbox.google)}
                  </Button>
                  <Button variant="outline" size="sm" onClick={disconnectCurrent} disabled={connecting}>
                    <Unlink className="w-4 h-4" /> {dict.dashboard.disconnect}
                  </Button>
                </>
              ) : (
                <Button size="sm" onClick={() => setProviderDialogOpen(true)} disabled={connecting}>
                  <Link2 className="w-4 h-4" /> {dict.mailbox.connect}
                </Button>
              )}
            </div>
          </div>
        </CardHeader>
        {(!googleStatus.configured || !microsoftStatus.configured) && (
          <CardContent className="space-y-2">
            {!googleStatus.configured && (
              <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-sm text-amber-900 dark:text-amber-200">
                {dict.dashboard.googleAdminHint}
              </div>
            )}
            {!microsoftStatus.configured && (
              <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-sm text-amber-900 dark:text-amber-200">
                {dict.dashboard.microsoftAdminHint}
              </div>
            )}
          </CardContent>
        )}
      </Card>

      <Dialog open={providerDialogOpen} onOpenChange={setProviderDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{dict.mailbox.chooseProvider}</DialogTitle>
            <DialogDescription>{dict.mailbox.chooseProviderDesc}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-3">
            <button
              type="button"
              disabled={!googleStatus.configured || connecting}
              onClick={() => {
                setProviderDialogOpen(false)
                connectGoogle()
              }}
              className={cn(
                'rounded-lg border p-4 text-left transition-colors',
                googleStatus.configured ? 'border-border hover:border-primary/50 hover:bg-accent' : 'opacity-50 cursor-not-allowed',
              )}
            >
              <span className="block text-sm font-medium">{dict.mailbox.google}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{dict.mailbox.googleDesc}</span>
            </button>
            <button
              type="button"
              disabled={!microsoftStatus.configured || connecting}
              onClick={() => {
                setProviderDialogOpen(false)
                connectMicrosoft()
              }}
              className={cn(
                'rounded-lg border p-4 text-left transition-colors',
                microsoftStatus.configured ? 'border-border hover:border-primary/50 hover:bg-accent' : 'opacity-50 cursor-not-allowed',
              )}
            >
              <span className="block text-sm font-medium">{dict.mailbox.microsoft}</span>
              <span className="mt-1 block text-xs text-muted-foreground">{dict.mailbox.microsoftDesc}</span>
            </button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Config summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <InfoCard icon={<AtSign className="w-5 h-5" />} label={dict.dashboard.recipientEmail} value={settings.recipientEmail} />
        <InfoCard icon={<Timer className="w-5 h-5" />} label={dict.dashboard.delayBetweenEmails} value={`${settings.sendDelayMs ?? 2000} ms`} />
        <InfoCard
          icon={<Gauge className="w-5 h-5" />}
          label={dict.dashboard.remainingToday}
          value={`${usage.remaining} / ${usage.cap}`}
          hint={usage.remaining <= 0 ? dict.dashboard.limitReached : dict.dashboard.usedToday(usage.used, usage.cap)}
        />
      </div>

      {/* Send */}
      <Card variant="interactive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center"><Send className="w-5 h-5" /></div>
            <div>
              <CardTitle>{dict.dashboard.sendFiles}</CardTitle>
              <CardDescription>{dict.dashboard.sendFilesDesc(settings.recipientEmail)}</CardDescription>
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
            <p className="text-sm font-medium">{dict.dashboard.dropzone}</p>
            <p className="text-xs text-muted-foreground mt-1">{dict.dashboard.dropzoneHint(MAX_FILES, MAX_FILE_BYTES / 1024 / 1024)}</p>
          </div>
          <input
            ref={inputRef}
            type="file"
            multiple
            className="hidden"
            onChange={(e) => { addFiles(e.target.files); e.target.value = '' }}
          />

          {files.length > 0 && (
            <ul className="divide-y rounded-md border max-h-72 overflow-y-auto">
              {files.map((f, i) => (
                <li key={`${f.name}-${f.size}-${i}`} className="flex items-center gap-3 px-3 py-2">
                  <FileText className="w-4 h-4 text-muted-foreground shrink-0" />
                  <span className="text-sm truncate flex-1" title={f.name}>{f.name}</span>
                  <span className="text-xs text-muted-foreground shrink-0">{formatSize(f.size)}</span>
                  <Button variant="ghost" size="sm" onClick={() => removeFile(i)} disabled={sending} aria-label={dict.dashboard.removeFile(f.name)}>
                    <X className="w-4 h-4" />
                  </Button>
                </li>
              ))}
            </ul>
          )}

          <div className="flex items-center gap-2 flex-wrap">
            <Button onClick={handleSend} disabled={busy || !anyConnected || files.length === 0}>
              {sending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              {sending ? dict.dashboard.sending : files.length > 0 ? dict.dashboard.sendCount(files.length) : dict.dashboard.sendFiles}
            </Button>
            {files.length > 0 && (
              <Button variant="outline" onClick={() => setFiles([])} disabled={busy}>
                <Trash2 className="w-4 h-4" /> {dict.common.clear}
              </Button>
            )}
            {files.length > 0 && (
              <span className="text-xs text-muted-foreground">{dict.dashboard.total(formatSize(totalSize))}</span>
            )}
          </div>
          {progress && (
            <div className="space-y-1">
              <div className="h-2 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary transition-all"
                  style={{ width: `${Math.round(((progress.sent + progress.failed) / Math.max(1, progress.total)) * 100)}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground">
                {dict.dashboard.batchOf(progress.batch, progress.totalBatches, progress.sent + progress.failed, progress.total)}
              </p>
            </div>
          )}
          <p className="text-xs text-muted-foreground">
            {dict.dashboard.oneEmailPerFile(settings.sendDelayMs ?? 2000)}
          </p>
        </CardContent>
      </Card>

      {/* Check */}
      <Card variant="interactive">
        <CardHeader>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center"><Inbox className="w-5 h-5" /></div>
            <div>
              <CardTitle>{dict.dashboard.checkForResponses}</CardTitle>
              <CardDescription>{dict.dashboard.checkDesc(settings.recipientEmail)}</CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-3">
          <Button className="w-full" size="lg" variant="secondary" onClick={handleCheck} disabled={busy || !anyConnected}>
            {checking ? <Loader2 className="w-4 h-4 animate-spin" /> : <Inbox className="w-4 h-4" />}
            {checking ? dict.dashboard.checking : dict.dashboard.checkForResponses}
          </Button>
          <p className="text-xs text-muted-foreground">
            {dict.dashboard.checkHint}
          </p>
          {!pickerSupported && (
            <div className="rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 p-3 text-xs text-amber-900 dark:text-amber-200">
              {dict.dashboard.noSaveDialog}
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
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex min-w-0 items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-slate-500/10 flex items-center justify-center shrink-0"><Activity className="w-5 h-5" /></div>
              <div className="min-w-0">
                <CardTitle>{dict.dashboard.activityLog}</CardTitle>
                <CardDescription>{dict.dashboard.last100}</CardDescription>
              </div>
            </div>
            <div className="flex shrink-0 gap-2">
              <Button variant="outline" size="sm" onClick={refreshLogs} disabled={logsLoading}>
                {logsLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCcw className="w-4 h-4" />}
                {dict.common.refresh}
              </Button>
              <Button variant="ghost" size="sm" onClick={clearLogs} disabled={logs.length === 0}>
                <Trash2 className="w-4 h-4" /> {dict.common.clear}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <ActivityList logs={logs} loading={logsLoading} dict={dict} />
        </CardContent>
      </Card>
    </div>
  )
}

function InfoCard({ icon, label, value, hint }: { icon: React.ReactNode; label: string; value: string; hint?: string }) {
  return (
    <Card>
      <CardContent className="pt-5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-primary/10 text-primary flex items-center justify-center">{icon}</div>
          <div className="min-w-0">
            <div className="text-xs text-muted-foreground">{label}</div>
            <div className="font-medium truncate" title={value}>{value}</div>
            {hint && <div className="text-xs text-muted-foreground truncate" title={hint}>{hint}</div>}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

function ActivityList({ logs, loading, dict }: { logs: ActivityLog[]; loading: boolean; dict: Dict }) {
  if (loading && logs.length === 0) {
    return <div className="py-8 text-center text-sm text-muted-foreground flex items-center justify-center gap-2"><Loader2 className="w-4 h-4 animate-spin" /> {dict.common.loading}</div>
  }
  if (logs.length === 0) {
    return <div className="py-10 text-center text-sm text-muted-foreground">{dict.dashboard.noActivity}</div>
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
                <span className="font-medium text-sm truncate">{log.fileName ?? (isSend ? dict.dashboard.file : isRecv ? dict.dashboard.message : log.action)}</span>
                <Badge variant={ok ? 'default' : 'destructive'} className={ok ? 'bg-emerald-500 hover:bg-emerald-500' : undefined}>
                  {ok ? <CheckCircle2 className="w-3 h-3" /> : <XCircle className="w-3 h-3" />}
                  {log.status}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {isSend ? `→ ${log.recipient ?? ''}` : isRecv ? `← ${log.sender ?? ''}` : ''}
                </span>
              </div>
              {log.message && <div className="text-xs text-muted-foreground mt-0.5 truncate">{log.message}</div>}
              <div className="text-[11px] font-mono text-muted-foreground mt-0.5">{new Date(log.createdAt).toLocaleString(dict.locale)}</div>
            </div>
          </li>
        )
      })}
    </ul>
  )
}
