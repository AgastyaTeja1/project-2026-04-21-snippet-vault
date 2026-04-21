import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft, Edit2, Trash2, Share2, Clock, Tag } from 'lucide-react'
import { getSnippetById } from '@/lib/snippets'
import { CodeBlock } from '@/components/CodeBlock'
import { LanguageBadge } from '@/components/LanguageFilter'
import { formatDate } from '@/lib/utils'
import { DeleteButton } from '@/components/DeleteButton'
import { ShareButton } from '@/components/ShareButton'

interface SnippetPageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: SnippetPageProps): Promise<Metadata> {
  const snippet = getSnippetById(params.id)
  if (!snippet) return { title: 'Snippet Not Found' }
  return {
    title: `${snippet.title} — Snippet Vault`,
    description: snippet.description || `${snippet.language} code snippet`,
  }
}

export default function SnippetPage({ params }: SnippetPageProps) {
  const snippet = getSnippetById(params.id)
  if (!snippet) notFound()

  return (
    <div className="mx-auto max-w-4xl">
      {/* Header */}
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex items-start gap-3">
          <Link href="/" className="btn-ghost mt-1 flex-shrink-0" aria-label="Back">
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-2xl font-bold text-slate-100 sm:text-3xl">{snippet.title}</h1>
            {snippet.description && (
              <p className="mt-1 text-slate-400">{snippet.description}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 sm:flex-shrink-0">
          <ShareButton shareToken={snippet.shareToken} title={snippet.title} />
          <Link
            href={`/snippets/${snippet.id}/edit`}
            className="btn-ghost"
            aria-label="Edit snippet"
          >
            <Edit2 className="h-4 w-4" />
            Edit
          </Link>
          <DeleteButton snippetId={snippet.id} />
        </div>
      </div>

      {/* Meta */}
      <div className="glass-card mb-6 flex flex-wrap items-center gap-4 px-5 py-3.5">
        <LanguageBadge language={snippet.language} size="md" />

        {snippet.tags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5">
            <Tag className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            {snippet.tags.map((tag) => (
              <Link
                key={tag}
                href={`/?tag=${encodeURIComponent(tag)}`}
                className="tag-badge transition-transform hover:scale-105"
              >
                {tag}
              </Link>
            ))}
          </div>
        )}

        <div className="flex items-center gap-1 text-xs text-slate-500 sm:ml-auto">
          <Clock className="h-3.5 w-3.5" />
          <span>Created {formatDate(snippet.createdAt)}</span>
          {snippet.updatedAt !== snippet.createdAt && (
            <span className="ml-1 text-slate-600">· Updated {formatDate(snippet.updatedAt)}</span>
          )}
        </div>
      </div>

      {/* Code */}
      <CodeBlock code={snippet.code} language={snippet.language} />
    </div>
  )
}
