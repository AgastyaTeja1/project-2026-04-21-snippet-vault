'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Copy, Check, Clock, Code2, Tag } from 'lucide-react'
import { useState } from 'react'
import type { Snippet } from '@/types'
import { formatRelativeTime, getLanguageColor, truncate } from '@/lib/utils'

interface SnippetCardProps {
  snippet: Snippet
  index?: number
}

export function SnippetCard({ snippet, index = 0 }: SnippetCardProps) {
  const [copied, setCopied] = useState(false)

  async function handleCopy(e: React.MouseEvent) {
    e.preventDefault()
    e.stopPropagation()
    await navigator.clipboard.writeText(snippet.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const langColor = getLanguageColor(snippet.language)
  const previewCode = truncate(snippet.code, 200)

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05, duration: 0.3 }}
    >
      <Link href={`/snippets/${snippet.id}`}>
        <div
          className="group glass-card-hover relative flex h-full flex-col gap-3 p-5 cursor-pointer"
          style={{ perspective: '1000px' }}
        >
          {/* Language dot + title */}
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <div
                className="mt-0.5 h-2.5 w-2.5 flex-shrink-0 rounded-full ring-2 ring-black/20"
                style={{ backgroundColor: langColor }}
                aria-hidden="true"
              />
              <h3
                className="font-semibold leading-snug text-slate-100 group-hover:text-sky-300 transition-colors duration-200 truncate"
                title={snippet.title}
              >
                {snippet.title}
              </h3>
            </div>

            {/* Copy button */}
            <button
              onClick={handleCopy}
              className="flex-shrink-0 rounded-md p-1.5 text-slate-500 opacity-0 transition-all duration-200 hover:bg-white/10 hover:text-slate-200 group-hover:opacity-100 active:scale-90"
              aria-label="Copy code"
            >
              {copied ? (
                <Check className="h-3.5 w-3.5 text-emerald-400" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </div>

          {/* Description */}
          {snippet.description && (
            <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">
              {snippet.description}
            </p>
          )}

          {/* Code preview */}
          <div
            className="rounded-md p-3 font-mono text-xs leading-relaxed overflow-hidden"
            style={{ background: 'rgba(0,0,0,0.4)', color: '#94a3b8' }}
          >
            <pre className="whitespace-pre-wrap break-all line-clamp-4">
              {previewCode}
            </pre>
          </div>

          {/* Tags */}
          {snippet.tags.length > 0 && (
            <div className="flex flex-wrap gap-1" role="list" aria-label="Tags">
              {snippet.tags.slice(0, 4).map((tag) => (
                <span key={tag} className="tag-badge" role="listitem">
                  <Tag className="h-2.5 w-2.5" />
                  {tag}
                </span>
              ))}
              {snippet.tags.length > 4 && (
                <span className="tag-badge opacity-60">+{snippet.tags.length - 4}</span>
              )}
            </div>
          )}

          {/* Footer */}
          <div className="mt-auto flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-1">
              <Code2 className="h-3 w-3" />
              <span className="capitalize">{snippet.language}</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <time dateTime={snippet.createdAt}>{formatRelativeTime(snippet.createdAt)}</time>
            </div>
          </div>

          {/* Gradient accent bottom border on hover */}
          <div
            className="absolute inset-x-0 bottom-0 h-0.5 rounded-b-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100"
            style={{ background: 'linear-gradient(90deg, #0ea5e9, #6366f1)' }}
            aria-hidden="true"
          />
        </div>
      </Link>
    </motion.div>
  )
}
