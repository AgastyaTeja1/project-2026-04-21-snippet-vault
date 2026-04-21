import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import { getSnippetById } from '@/lib/snippets'
import { SnippetForm } from '@/components/SnippetForm'

interface EditPageProps {
  params: { id: string }
}

export async function generateMetadata({ params }: EditPageProps): Promise<Metadata> {
  const snippet = getSnippetById(params.id)
  if (!snippet) return { title: 'Snippet Not Found' }
  return { title: `Edit: ${snippet.title} — Snippet Vault` }
}

export default function EditSnippetPage({ params }: EditPageProps) {
  const snippet = getSnippetById(params.id)
  if (!snippet) notFound()

  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link
          href={`/snippets/${snippet.id}`}
          className="btn-ghost"
          aria-label="Back to snippet"
        >
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Edit Snippet</h1>
          <p className="truncate text-sm text-slate-500">{snippet.title}</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <SnippetForm mode="edit" snippet={snippet} />
      </div>
    </div>
  )
}
