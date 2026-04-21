'use client'

import { useRouter, useSearchParams } from 'next/navigation'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

interface PaginationProps {
  page: number
  totalPages: number
  total: number
}

export function Pagination({ page, totalPages, total }: PaginationProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  function goToPage(p: number) {
    const params = new URLSearchParams(searchParams.toString())
    if (p === 1) {
      params.delete('page')
    } else {
      params.set('page', String(p))
    }
    const qs = params.toString()
    router.push(qs ? `/?${qs}` : '/')
  }

  if (totalPages <= 1) return null

  const pages: number[] = []
  const delta = 2
  for (let i = Math.max(1, page - delta); i <= Math.min(totalPages, page + delta); i++) {
    pages.push(i)
  }

  return (
    <div className="flex items-center justify-between gap-2 pt-4">
      <p className="text-sm text-slate-500">
        {total} snippet{total !== 1 ? 's' : ''}
      </p>
      <div className="flex items-center gap-1" role="navigation" aria-label="Pagination">
        <button
          onClick={() => goToPage(page - 1)}
          disabled={page <= 1}
          className={cn(
            'btn-ghost rounded-md p-2',
            page <= 1 && 'cursor-not-allowed opacity-40'
          )}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>

        {pages[0] > 1 && (
          <>
            <button onClick={() => goToPage(1)} className="btn-ghost min-w-[36px] justify-center rounded-md py-2 text-sm">
              1
            </button>
            {pages[0] > 2 && <span className="px-1 text-slate-500">…</span>}
          </>
        )}

        {pages.map((p) => (
          <button
            key={p}
            onClick={() => goToPage(p)}
            className={cn(
              'min-w-[36px] justify-center rounded-md py-2 text-sm transition-all',
              p === page
                ? 'bg-sky-500 font-semibold text-white shadow-lg shadow-sky-500/25'
                : 'btn-ghost'
            )}
            aria-current={p === page ? 'page' : undefined}
          >
            {p}
          </button>
        ))}

        {pages[pages.length - 1] < totalPages && (
          <>
            {pages[pages.length - 1] < totalPages - 1 && (
              <span className="px-1 text-slate-500">…</span>
            )}
            <button onClick={() => goToPage(totalPages)} className="btn-ghost min-w-[36px] justify-center rounded-md py-2 text-sm">
              {totalPages}
            </button>
          </>
        )}

        <button
          onClick={() => goToPage(page + 1)}
          disabled={page >= totalPages}
          className={cn(
            'btn-ghost rounded-md p-2',
            page >= totalPages && 'cursor-not-allowed opacity-40'
          )}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  )
}
