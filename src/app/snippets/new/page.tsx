import type { Metadata } from 'next'
import { SnippetForm } from '@/components/SnippetForm'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export const metadata: Metadata = {
  title: 'New Snippet — Snippet Vault',
}

export default function NewSnippetPage() {
  return (
    <div className="mx-auto max-w-3xl">
      <div className="mb-6 flex items-center gap-3">
        <Link href="/" className="btn-ghost" aria-label="Back to snippets">
          <ArrowLeft className="h-4 w-4" />
          Back
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-slate-100">New Snippet</h1>
          <p className="text-sm text-slate-500">Add a new code snippet to your vault</p>
        </div>
      </div>

      <div className="glass-card p-6">
        <SnippetForm mode="create" />
      </div>
    </div>
  )
}
