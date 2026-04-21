'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { useCallback } from 'react'
import { Hash } from 'lucide-react'
import type { Tag } from '@/types'
import { cn } from '@/lib/utils'

interface TagFilterProps {
  tags: Tag[]
}

export function TagFilter({ tags }: TagFilterProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const activeTag = searchParams.get('tag') || ''

  const handleTagClick = useCallback(
    (tagName: string) => {
      const params = new URLSearchParams(searchParams.toString())
      if (activeTag === tagName) {
        params.delete('tag')
      } else {
        params.set('tag', tagName)
      }
      params.delete('page')
      router.push(`/?${params.toString()}`)
    },
    [router, searchParams, activeTag]
  )

  if (tags.length === 0) return null

  return (
    <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by tag">
      {tags.map((tag) => (
        <button
          key={tag.id}
          onClick={() => handleTagClick(tag.name)}
          className={cn(
            'inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-medium transition-all duration-200 active:scale-95',
            activeTag === tag.name
              ? 'bg-sky-500 text-white shadow-lg shadow-sky-500/25'
              : 'tag-badge hover:scale-105'
          )}
          aria-pressed={activeTag === tag.name}
        >
          <Hash className="h-2.5 w-2.5" />
          {tag.name}
          <span
            className={cn(
              'ml-0.5 rounded-full px-1 text-[10px]',
              activeTag === tag.name ? 'bg-white/20' : 'bg-sky-500/20'
            )}
          >
            {tag.count}
          </span>
        </button>
      ))}
    </div>
  )
}
