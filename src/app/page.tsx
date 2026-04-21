import { Suspense } from 'react'
import Link from 'next/link'
import { Plus, Code2, Tag, TrendingUp } from 'lucide-react'
import { listSnippets, getAllTags } from '@/lib/snippets'
import { SnippetCard } from '@/components/SnippetCard'
import { SkeletonGrid } from '@/components/SkeletonCard'
import { SearchBar } from '@/components/SearchBar'
import { TagFilter } from '@/components/TagFilter'
import { LanguageFilter } from '@/components/LanguageFilter'
import { Pagination } from '@/components/Pagination'

interface HomePageProps {
  searchParams: {
    search?: string
    tag?: string
    language?: string
    page?: string
  }
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const search = searchParams.search || ''
  const tag = searchParams.tag || ''
  const language = searchParams.language || ''
  const page = Math.max(1, parseInt(searchParams.page || '1', 10))

  const [result, tags] = await Promise.all([
    listSnippets({ search, tag, language, page, limit: 12 }),
    getAllTags(),
  ])

  const hasFilters = !!(search || tag || language)

  return (
    <div className="flex flex-col gap-8">
      {/* Hero section — only shown when no filters active and first page */}
      {!hasFilters && page === 1 && result.total === 0 && (
        <div className="flex flex-col items-center gap-6 py-16 text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 shadow-2xl shadow-sky-500/25">
            <Code2 className="h-10 w-10 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-100 sm:text-4xl">
              Welcome to <span className="gradient-text">Snippet Vault</span>
            </h1>
            <p className="mt-3 max-w-md text-slate-400">
              Your personal code library. Store, search, and share snippets across all your projects.
            </p>
          </div>
          <div className="flex flex-col items-center gap-3 sm:flex-row">
            <Link href="/snippets/new" className="btn-primary">
              <Plus className="h-4 w-4" />
              Create your first snippet
            </Link>
          </div>
        </div>
      )}

      {/* Stats bar — shown when snippets exist */}
      {result.total > 0 && !hasFilters && page === 1 && (
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-3">
          {[
            { icon: Code2, label: 'Total Snippets', value: result.total },
            { icon: Tag, label: 'Tags', value: tags.length },
            { icon: TrendingUp, label: 'Languages', value: new Set(result.snippets.map((s) => s.language)).size },
          ].map(({ icon: Icon, label, value }) => (
            <div key={label} className="glass-card flex items-center gap-3 px-4 py-3">
              <div className="rounded-lg bg-sky-500/10 p-2">
                <Icon className="h-4 w-4 text-sky-400" />
              </div>
              <div>
                <p className="text-xl font-bold text-slate-100">{value}</p>
                <p className="text-xs text-slate-500">{label}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Search + filters */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Suspense fallback={<div className="skeleton h-10 flex-1 rounded-lg" />}>
            <SearchBar className="flex-1" />
          </Suspense>
          <Suspense fallback={<div className="skeleton h-10 w-40 rounded-lg" />}>
            <LanguageFilter />
          </Suspense>
          <Link href="/snippets/new" className="btn-primary sm:w-auto">
            <Plus className="h-4 w-4" />
            New
          </Link>
        </div>

        {tags.length > 0 && (
          <Suspense fallback={null}>
            <TagFilter tags={tags} />
          </Suspense>
        )}
      </div>

      {/* Results */}
      {result.snippets.length > 0 ? (
        <>
          <Suspense fallback={<SkeletonGrid />}>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {result.snippets.map((snippet, i) => (
                <SnippetCard key={snippet.id} snippet={snippet} index={i} />
              ))}
            </div>
          </Suspense>
          <Suspense fallback={null}>
            <Pagination page={result.page} totalPages={result.totalPages} total={result.total} />
          </Suspense>
        </>
      ) : hasFilters ? (
        <div className="py-16 text-center">
          <p className="text-lg font-medium text-slate-300">No snippets found</p>
          <p className="mt-1 text-sm text-slate-500">
            Try adjusting your search or filters
          </p>
          <Link href="/" className="btn-ghost mt-4 inline-flex">
            Clear filters
          </Link>
        </div>
      ) : null}
    </div>
  )
}
