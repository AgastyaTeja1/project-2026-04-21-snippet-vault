import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { BookMarked, ArrowLeft } from 'lucide-react'
import { getSnippetByShareToken } from '@/lib/snippets'
import { CodeBlock } from '@/components/CodeBlock'
import { LanguageBadge } from '@/components/LanguageFilter'
import { formatDate } from '@/lib/utils'

interface SharePageProps {
  params: { token: string }
}

export async function generateMetadata({ params }: SharePageProps): Promise<Metadata> {
  const snippet = getSnippetByShareToken(params.token)
  if (!snippet) return { title: 'Snippet Not Found' }
  return {
    title: `${snippet.title} — Shared Snippet`,
    description: snippet.description || `${snippet.language} code snippet shared via Snippet Vault`,
  }
}

export default function SharePage({ params }: SharePageProps) {
  const snippet = getSnippetByShareToken(params.token)
  if (!snippet) notFound()

  return (
    <div className="mx-auto max-w-4xl">
      {/* Shared badge */}
      <div className="mb-6 flex items-center justify-between">
        <Link href="/" className="btn-ghost">
          <ArrowLeft className="h-4 w-4" />
          Snippet Vault
        </Link>
        <div className="flex items-center gap-2 rounded-full border border-sky-500/30 bg-sky-500/10 px-3 py-1.5 text-xs font-medium text-sky-400">
          <BookMarked className="h-3 w-3" />
          Shared Snippet
        </div>
      </div>

      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">{snippet.title}</h1>
        {snippet.description && (
          <p className="mt-2 text-slate-400">{snippet.description}</p>
        )}
      </div>

      <div className="glass-card mb-6 flex flex-wrap items-center gap-4 px-5 py-3.5">
        <LanguageBadge language={snippet.language} size="md" />
        {snippet.tags.map((tag) => (
          <span key={tag} className="tag-badge">{tag}</span>
        ))}
        <span className="text-xs text-slate-500 sm:ml-auto">
          Shared on {formatDate(snippet.createdAt)}
        </span>
      </div>

      <CodeBlock code={snippet.code} language={snippet.language} />

      <div className="mt-8 text-center">
        <p className="text-sm text-slate-500">
          Want to save your own snippets?{' '}
          <Link href="/" className="text-sky-400 hover:underline">
            Open Snippet Vault
          </Link>
        </p>
      </div>
    </div>
  )
}
