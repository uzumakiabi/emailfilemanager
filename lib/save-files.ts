export type SaveOutcome = 'saved' | 'cancelled' | 'failed'

export type SaveResult = { filename: string; outcome: SaveOutcome; error?: string }

export type SaveItem = { filename: string; url: string; mimeType?: string }

export function supportsSavePicker(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).showSaveFilePicker === 'function'
}

export function supportsDirectoryPicker(): boolean {
  return typeof window !== 'undefined' && typeof (window as any).showDirectoryPicker === 'function'
}

function isAbort(e: any): boolean {
  return e?.name === 'AbortError' || e?.name === 'NotAllowedError'
}

function uniqueName(name: string, used: Set<string>): string {
  if (!used.has(name)) {
    used.add(name)
    return name
  }
  const dot = name.lastIndexOf('.')
  const base = dot > 0 ? name.slice(0, dot) : name
  const ext = dot > 0 ? name.slice(dot) : ''
  let i = 1
  let candidate = `${base} (${i})${ext}`
  while (used.has(candidate)) {
    i += 1
    candidate = `${base} (${i})${ext}`
  }
  used.add(candidate)
  return candidate
}

async function fetchBlob(url: string): Promise<Blob> {
  const res = await fetch(url, { cache: 'no-store' })
  if (!res.ok) {
    let message = `Download failed (${res.status})`
    try {
      const d = await res.json()
      if (d?.error) message = d.error
    } catch {}
    throw new Error(message)
  }
  return await res.blob()
}

async function writeToHandle(handle: any, blob: Blob): Promise<void> {
  const writable = await handle.createWritable()
  await writable.write(blob)
  await writable.close()
}

function browserDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  document.body.appendChild(a)
  a.click()
  a.remove()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
}

/**
 * Saves attachments to the user's machine.
 * - 2+ files with directory picker support: one folder prompt, all files written there.
 * - otherwise: one "Save as" prompt per file.
 * - no picker support (Safari/Firefox): normal browser download.
 */
export async function saveAttachments(items: SaveItem[]): Promise<SaveResult[]> {
  const results: SaveResult[] = []
  if (items.length === 0) return results

  const used = new Set<string>()

  if (items.length > 1 && supportsDirectoryPicker()) {
    let dir: any
    try {
      dir = await (window as any).showDirectoryPicker({ mode: 'readwrite' })
    } catch (e: any) {
      if (isAbort(e)) return items.map((i) => ({ filename: i.filename, outcome: 'cancelled' as SaveOutcome }))
      return items.map((i) => ({ filename: i.filename, outcome: 'failed' as SaveOutcome, error: e?.message ?? 'Could not open the folder picker' }))
    }

    for (const item of items) {
      const name = uniqueName(item.filename, used)
      try {
        const blob = await fetchBlob(item.url)
        const handle = await dir.getFileHandle(name, { create: true })
        await writeToHandle(handle, blob)
        results.push({ filename: name, outcome: 'saved' })
      } catch (e: any) {
        results.push({ filename: name, outcome: 'failed', error: e?.message ?? 'Could not save the file' })
      }
    }
    return results
  }

  for (const item of items) {
    const name = uniqueName(item.filename, used)

    if (supportsSavePicker()) {
      let handle: any
      try {
        handle = await (window as any).showSaveFilePicker({ suggestedName: name })
      } catch (e: any) {
        if (isAbort(e)) {
          results.push({ filename: name, outcome: 'cancelled' })
          continue
        }
        results.push({ filename: name, outcome: 'failed', error: e?.message ?? 'Could not open the save dialog' })
        continue
      }
      try {
        const blob = await fetchBlob(item.url)
        await writeToHandle(handle, blob)
        results.push({ filename: name, outcome: 'saved' })
      } catch (e: any) {
        results.push({ filename: name, outcome: 'failed', error: e?.message ?? 'Could not save the file' })
      }
      continue
    }

    try {
      const blob = await fetchBlob(item.url)
      browserDownload(blob, name)
      results.push({ filename: name, outcome: 'saved' })
    } catch (e: any) {
      results.push({ filename: name, outcome: 'failed', error: e?.message ?? 'Could not download the file' })
    }
  }

  return results
}
