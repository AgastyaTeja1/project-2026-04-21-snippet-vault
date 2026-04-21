'use client'

import { useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import { Tag, X, Loader2, Save, AlertCircle } from 'lucide-react'
import { SUPPORTED_LANGUAGES } from '@/types'
import type { Snippet, CreateSnippetInput, UpdateSnippetInput } from '@/types'
import { parseTagsInput } from '@/lib/utils'

interface SnippetFormProps {
  snippet?: Snippet
  mode: 'create' | 'edit'
}

export function SnippetForm({ snippet, mode }: SnippetFormProps) {
  const router = useRouter()
  const [title, setTitle] = useState(snippet?.title || '')
  const [description, setDescription] = useState(snippet?.description || '')
  const [language, setLanguage] = useState(snippet?.language || 'javascript')
  const [code, setCode] = useState(snippet?.code || '')
  const [tagInput, setTagInput] = useState('')
  const [tags, setTags] = useState<string[]>(snippet?.tags || [])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  function addTag() {
    const parsed = parseTagsInput(tagInput)
    const newTags = Array.from(new Set([...tags, ...parsed])).slice(0, 10)
    setTags(newTags)
    setTagInput('')
  }

  function removeTag(tag: string) {
    setTags((prev) => prev.filter((t) => t !== tag))
  }

  function handleTagKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      if (tagInput.trim()) addTag()
    } else if (e.key === 'Backspace' && !tagInput && tags.length > 0) {
      setTags((prev) => prev.slice(0, -1))
    }
  }

  // Handle Tab key in code editor
  function handleCodeKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === 'Tab') {
      e.preventDefault()
      const el = e.currentTarget
      const start = el.selectionStart
      const end = el.selectionEnd
      const newCode = code.slice(0, start) + '  ' + code.slice(end)
      setCode(newCode)
      requestAnimationFrame(() => {
        el.selectionStart = start + 2
        el.selectionEnd = start + 2
      })
    }
  }

  const validate = useCallback((): string | null => {
    if (!title.trim()) return 'Title is required'
    if (title.length > 200) return 'Title must be 200 characters or less'
    if (!code.trim()) return 'Code is required'
    if (code.length > 100_000) return 'Code must be 100,000 characters or less'
    if (description.length > 500) return 'Description must be 500 characters or less'
    return null
  }, [title, code, description])

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const validationError = validate()
    if (validationError) {
      setError(validationError)
      return
    }

    setLoading(true)
    setError(null)

    try {
      const payload: CreateSnippetInput | UpdateSnippetInput = {
        title: title.trim(),
        description: description.trim(),
        language,
        code,
        tags,
      }

      const url = mode === 'create' ? '/api/snippets' : `/api/snippets/${snippet!.id}`
      const method = mode === 'create' ? 'POST' : 'PUT'

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (!res.ok) {
        const data = await res.json()
        throw new Error(data.error || 'Failed to save snippet')
      }

      const saved: Snippet = await res.json()
      router.push(`/snippets/${saved.id}`)
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6" noValidate>
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="flex items-center gap-2 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
            role="alert"
          >
            <AlertCircle className="h-4 w-4 flex-shrink-0" />
            {error}
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid gap-6 sm:grid-cols-2">
        {/* Title */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="title" className="text-sm font-medium text-slate-300">
            Title <span className="text-red-400">*</span>
          </label>
          <input
            id="title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Debounce function in TypeScript"
            className="input-field"
            maxLength={200}
            required
          />
        </div>

        {/* Description */}
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="description" className="text-sm font-medium text-slate-300">
            Description <span className="text-slate-500">(optional)</span>
          </label>
          <textarea
            id="description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Brief description of what this snippet does..."
            className="input-field resize-none"
            rows={2}
            maxLength={500}
          />
        </div>

        {/* Language */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="language" className="text-sm font-medium text-slate-300">
            Language <span className="text-red-400">*</span>
          </label>
          <select
            id="language"
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="input-field cursor-pointer"
            required
          >
            {SUPPORTED_LANGUAGES.map(({ value, label }) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
        </div>

        {/* Tags */}
        <div className="flex flex-col gap-1.5">
          <label htmlFor="tag-input" className="text-sm font-medium text-slate-300">
            Tags <span className="text-slate-500">(up to 10)</span>
          </label>
          <div
            className="input-field flex flex-wrap items-center gap-1.5 min-h-[40px] cursor-text"
            onClick={() => document.getElementById('tag-input')?.focus()}
          >
            {tags.map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 border border-sky-500/30 px-2 py-0.5 text-xs font-medium text-sky-300"
              >
                <Tag className="h-2.5 w-2.5" />
                {tag}
                <button
                  type="button"
                  onClick={() => removeTag(tag)}
                  className="ml-0.5 rounded-full hover:bg-sky-500/30 p-0.5 transition-colors"
                  aria-label={`Remove tag ${tag}`}
                >
                  <X className="h-2.5 w-2.5" />
                </button>
              </span>
            ))}
            {tags.length < 10 && (
              <input
                id="tag-input"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={handleTagKeyDown}
                onBlur={() => { if (tagInput.trim()) addTag() }}
                placeholder={tags.length === 0 ? 'Add tags (press Enter or comma)' : ''}
                className="flex-1 min-w-[100px] bg-transparent text-sm outline-none placeholder:text-slate-500"
              />
            )}
          </div>
        </div>
      </div>

      {/* Code editor */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="code" className="text-sm font-medium text-slate-300">
          Code <span className="text-red-400">*</span>
        </label>
        <div
          className="relative rounded-xl overflow-hidden"
          style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)' }}
        >
          {/* Editor header */}
          <div
            className="flex items-center gap-2 px-4 py-2.5"
            style={{ borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}
          >
            <div className="flex gap-1.5" aria-hidden="true">
              <div className="h-3 w-3 rounded-full bg-red-500/60" />
              <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
              <div className="h-3 w-3 rounded-full bg-green-500/60" />
            </div>
            <span className="text-xs text-slate-500">
              {language} · {code.split('\n').length} lines
            </span>
          </div>
          <textarea
            id="code"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            onKeyDown={handleCodeKeyDown}
            placeholder={`// Paste your ${language} code here...`}
            className="code-area border-0 rounded-none bg-transparent"
            rows={16}
            spellCheck={false}
            autoCorrect="off"
            autoCapitalize="off"
            required
          />
        </div>
        <p className="text-xs text-slate-500">
          {code.length.toLocaleString()} / 100,000 characters · Tab key inserts 2 spaces
        </p>
      </div>

      {/* Submit */}
      <div className="flex items-center justify-end gap-3">
        <button
          type="button"
          onClick={() => router.back()}
          className="btn-ghost"
          disabled={loading}
        >
          Cancel
        </button>
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Saving...
            </>
          ) : (
            <>
              <Save className="h-4 w-4" />
              {mode === 'create' ? 'Create Snippet' : 'Save Changes'}
            </>
          )}
        </button>
      </div>
    </form>
  )
}
