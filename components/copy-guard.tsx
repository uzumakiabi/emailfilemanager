'use client'

import { useEffect } from 'react'

export function CopyGuard() {
  useEffect(() => {
    const onContextMenu = (event: MouseEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, [data-allow-copy]')) return
      event.preventDefault()
    }

    const onKeyDown = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase()
      const mod = event.ctrlKey || event.metaKey
      if (key === 'f12') {
        event.preventDefault()
        return
      }
      if (!mod) return
      if (key === 'u' || key === 's') {
        event.preventDefault()
        return
      }
      if (event.shiftKey && (key === 'i' || key === 'j' || key === 'c')) {
        event.preventDefault()
      }
    }

    const onCopy = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null
      if (target?.closest('input, textarea, [data-allow-copy]')) return
      const selection = window.getSelection()?.toString() ?? ''
      if (selection.length > 120) event.preventDefault()
    }

    document.addEventListener('contextmenu', onContextMenu)
    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('copy', onCopy)
    return () => {
      document.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('copy', onCopy)
    }
  }, [])

  return null
}
