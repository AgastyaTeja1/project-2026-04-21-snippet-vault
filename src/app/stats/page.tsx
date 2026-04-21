import type { Metadata } from 'next'
import Link from 'next/link'
import { Code2, Tag, Hash, TrendingUp, Clock, ArrowRight } from 'lucide-react'
import { getStats } from '@/lib/snippets'
import { LanguageBadge } from '@/components/LanguageFilter'
import { formatRelativeTime, getLanguageColor } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Stats — Snippet Vault',
  description: 'Analytics and statistics for your code snippet library',
}

export default function StatsPage() {
  const stats = getStats()
  const maxCount = Math.max(...stats.languages.map((l) => l.count), 1)

  return (
    <div className="mx-auto max-w-4xl flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-bold text-slate-100">
          Library <span className="gradient-text">Stats</span>
        </h1>
        <p className="mt-1 text-slate-400">Analytics for your code snippet collection</p>
      </div>

      {/* Overview cards */}
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          {
            icon: Code2,
            label: 'Total Snippets',
            value: stats.totalSnippets,
            color: 'sky',
            gradient: 'from-sky-500 to-blue-600',
          },
          {
            icon: Tag,
            label: 'Active Tags',
            value: stats.totalTags,
            color: 'indigo',
            gradient: 'from-indigo-500 to-purple-600',
          },
          {
            icon: Hash,
            label: 'Languages Used',
            value: stats.languages.length,
            color: 'purple',
            gradient: 'from-purple-500 to-pink-600',
          },
        ].map(({ icon: Icon, label, value, gradient }) => (
          <div key={label} className="glass-card p-6">
            <div
              className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br ${gradient} shadow-lg`}
            >
              <Icon className="h-6 w-6 text-white" />
            </div>
            <p className="text-4xl font-bold text-slate-100">{value}</p>
            <p className="mt-1 text-sm text-slate-400">{label}</p>
          </div>
        ))}
      </div>

      {/* Language breakdown */}
      {stats.languages.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <TrendingUp className="h-5 w-5 text-sky-400" />
            Language Breakdown
          </h2>
          <div className="flex flex-col gap-3">
            {stats.languages.map(({ language, count }) => {
              const pct = Math.round((count / maxCount) * 100)
              const color = getLanguageColor(language)
              return (
                <div key={language}>
                  <div className="mb-1.5 flex items-center justify-between text-sm">
                    <LanguageBadge language={language} />
                    <span className="font-medium text-slate-300">
                      {count} snippet{count !== 1 ? 's' : ''}
                    </span>
                  </div>
                  <div
                    className="h-2 w-full overflow-hidden rounded-full"
                    style={{ background: 'rgba(255,255,255,0.05)' }}
                  >
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{
                        width: `${pct}%`,
                        background: `linear-gradient(90deg, ${color}, ${color}88)`,
                        boxShadow: `0 0 8px ${color}44`,
                      }}
                    />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {/* Recent snippets */}
      {stats.recentSnippets.length > 0 && (
        <div className="glass-card p-6">
          <h2 className="mb-5 flex items-center gap-2 text-lg font-semibold text-slate-100">
            <Clock className="h-5 w-5 text-sky-400" />
            Recent Snippets
          </h2>
          <div className="flex flex-col divide-y" style={{ borderColor: 'var(--border)' }}>
            {stats.recentSnippets.map((snippet) => (
              <Link
                key={snippet.id}
                href={`/snippets/${snippet.id}`}
                className="group flex items-center justify-between gap-4 py-3 transition-all first:pt-0 last:pb-0 hover:text-sky-400"
              >
                <div className="flex min-w-0 items-center gap-3">
                  <div
                    className="h-2 w-2 flex-shrink-0 rounded-full"
                    style={{ background: getLanguageColor(snippet.language) }}
                    aria-hidden="true"
                  />
                  <span className="truncate font-medium text-slate-200 group-hover:text-sky-300 transition-colors">
                    {snippet.title}
                  </span>
                </div>
                <div className="flex flex-shrink-0 items-center gap-2 text-xs text-slate-500">
                  <span>{formatRelativeTime(snippet.createdAt)}</span>
                  <ArrowRight className="h-3 w-3 opacity-0 transition-opacity group-hover:opacity-100" />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      {stats.totalSnippets === 0 && (
        <div className="py-16 text-center">
          <p className="text-lg font-medium text-slate-300">No snippets yet</p>
          <p className="mt-1 text-sm text-slate-500">Create your first snippet to see stats</p>
          <Link href="/snippets/new" className="btn-primary mt-4 inline-flex">
            <Code2 className="h-4 w-4" />
            Create Snippet
          </Link>
        </div>
      )}
    </div>
  )
}
