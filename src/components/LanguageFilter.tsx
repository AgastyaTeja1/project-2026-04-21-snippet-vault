'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { SUPPORTED_LANGUAGES } from '@/types'
import { getLanguageColor } from '@/lib/utils'
import { cn } from '@/lib/utils'

export function LanguageFilter() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeLang = searchParams.get('language') || ''

  const handleLangClick = useCallback(
    (lang: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (activeLang === lang) {
        params.delete('language')
      } else {
        params.set('language', lang)
      }
      params.delete('page')
      router.push(`/?${params.toString()}`)
    },
    [router, searchParams, activeLang]
  )

  return (
    <select
      value={activeLang}
      onChange={(e) => handleLangClick(e.target.value)}
      className="input-field w-auto cursor-pointer"
      aria-label="Filter by language"
    >
      <option value="">All Languages</option>
      {SUPPORTED_LANGUAGES.map(({ value, label }) => (
        <option key={value} value={value}>
          {label}
        </option>
      ))}
    </select>
  )
}

interface LanguageBadgeProps {
  language: string
  size?: 'sm' | 'md'
}

export function LanguageBadge({ language, size = 'sm' }: LanguageBadgeProps) {
  const color = getLanguageColor(language)
  const label = SUPPORTED_LANGUAGES.find((l) => l.value === language)?.label || language

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full font-medium',
        size === 'sm' ? 'px-2.5 py-0.5 text-xs' : 'px-3 py-1 text-sm'
      )}
      style={{
        background: `${color}18`,
        border: `1px solid ${color}40`,
        color: color,
      }}
    >
      <span
        className="h-1.5 w-1.5 rounded-full"
        style={{ background: color }}
        aria-hidden="true"
      />
      {label}
    </span>
  )
}
