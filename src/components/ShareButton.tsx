'use client'

import { useState } from 'react'
import { Share2, Check, Link2 } from 'lucide-react'

interface ShareButtonProps {
  shareToken: string
  title: string
}

export function ShareButton({ shareToken, title }: ShareButtonProps) {
  const [copied, setCopied] = useState(false)

  async function handleShare() {
    const shareUrl = `${window.location.origin}/share/${shareToken}`

    if (navigator.share) {
      try {
        await navigator.share({ title, url: shareUrl })
        return
      } catch {
        // Fall through to clipboard copy
      }
    }

    await navigator.clipboard.writeText(shareUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2500)
  }

  return (
    <button
      onClick={handleShare}
      className="btn-ghost"
      aria-label="Share snippet"
    >
      {copied ? (
        <>
          <Check className="h-4 w-4 text-emerald-400" />
          <span className="text-emerald-400">Copied!</span>
        </>
      ) : (
        <>
          <Share2 className="h-4 w-4" />
          Share
        </>
      )}
    </button>
  )
}
