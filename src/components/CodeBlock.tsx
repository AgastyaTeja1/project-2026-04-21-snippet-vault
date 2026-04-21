'use client'

import { useEffect, useRef, useState } from 'react'
import { Copy, Check, Download } from 'lucide-react'

interface CodeBlockProps {
  code: string
  language: string
}

export function CodeBlock({ code, language }: CodeBlockProps) {
  const codeRef = useRef<HTMLElement>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    async function highlight() {
      if (!codeRef.current) return
      const hljs = (await import('highlight.js/lib/core')).default

      // Dynamically import only the needed language
      const langMap: Record<string, () => Promise<{ default: unknown }>> = {
        javascript: () => import('highlight.js/lib/languages/javascript'),
        typescript: () => import('highlight.js/lib/languages/typescript'),
        python: () => import('highlight.js/lib/languages/python'),
        rust: () => import('highlight.js/lib/languages/rust'),
        go: () => import('highlight.js/lib/languages/go'),
        java: () => import('highlight.js/lib/languages/java'),
        c: () => import('highlight.js/lib/languages/c'),
        cpp: () => import('highlight.js/lib/languages/cpp'),
        csharp: () => import('highlight.js/lib/languages/csharp'),
        ruby: () => import('highlight.js/lib/languages/ruby'),
        php: () => import('highlight.js/lib/languages/php'),
        swift: () => import('highlight.js/lib/languages/swift'),
        kotlin: () => import('highlight.js/lib/languages/kotlin'),
        html: () => import('highlight.js/lib/languages/xml'),
        xml: () => import('highlight.js/lib/languages/xml'),
        css: () => import('highlight.js/lib/languages/css'),
        scss: () => import('highlight.js/lib/languages/scss'),
        sql: () => import('highlight.js/lib/languages/sql'),
        shell: () => import('highlight.js/lib/languages/shell'),
        bash: () => import('highlight.js/lib/languages/bash'),
        yaml: () => import('highlight.js/lib/languages/yaml'),
        json: () => import('highlight.js/lib/languages/json'),
        markdown: () => import('highlight.js/lib/languages/markdown'),
        dockerfile: () => import('highlight.js/lib/languages/dockerfile'),
        graphql: () => import('highlight.js/lib/languages/graphql'),
      }

      const load = langMap[language]
      if (load) {
        try {
          const mod = await load()
          hljs.registerLanguage(language === 'html' ? 'xml' : language, (mod as { default: unknown }).default as Parameters<typeof hljs.registerLanguage>[1])
        } catch {
          // Language not found, use auto-detect
        }
      }

      if (codeRef.current) {
        codeRef.current.textContent = code
        codeRef.current.className = `hljs language-${language}`
        hljs.highlightElement(codeRef.current)
      }
    }

    highlight()
  }, [code, language])

  async function handleCopy() {
    await navigator.clipboard.writeText(code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  function handleDownload() {
    const extMap: Record<string, string> = {
      javascript: 'js',
      typescript: 'ts',
      python: 'py',
      rust: 'rs',
      go: 'go',
      java: 'java',
      c: 'c',
      cpp: 'cpp',
      csharp: 'cs',
      ruby: 'rb',
      php: 'php',
      swift: 'swift',
      kotlin: 'kt',
      html: 'html',
      css: 'css',
      scss: 'scss',
      sql: 'sql',
      shell: 'sh',
      bash: 'sh',
      yaml: 'yaml',
      json: 'json',
      xml: 'xml',
      markdown: 'md',
      dockerfile: 'Dockerfile',
      graphql: 'graphql',
      plaintext: 'txt',
    }
    const ext = extMap[language] || 'txt'
    const blob = new Blob([code], { type: 'text/plain' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `snippet.${ext}`
    a.click()
    URL.revokeObjectURL(url)
  }

  const lineCount = code.split('\n').length

  return (
    <div
      className="group relative rounded-xl overflow-hidden"
      style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid var(--border)' }}
    >
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-2.5"
        style={{ borderBottom: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}
      >
        <div className="flex items-center gap-2">
          {/* Mac-style dots */}
          <div className="flex gap-1.5" aria-hidden="true">
            <div className="h-3 w-3 rounded-full bg-red-500/60" />
            <div className="h-3 w-3 rounded-full bg-yellow-500/60" />
            <div className="h-3 w-3 rounded-full bg-green-500/60" />
          </div>
          <span className="text-xs text-slate-500">
            {lineCount} {lineCount === 1 ? 'line' : 'lines'}
          </span>
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleDownload}
            className="rounded-md p-1.5 text-slate-500 transition-all hover:bg-white/10 hover:text-slate-200 active:scale-90"
            aria-label="Download code"
          >
            <Download className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs text-slate-400 transition-all hover:bg-white/10 hover:text-slate-200 active:scale-95"
            aria-label="Copy code"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                <span className="text-emerald-400">Copied!</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                Copy
              </>
            )}
          </button>
        </div>
      </div>

      {/* Code with line numbers */}
      <div className="flex overflow-x-auto">
        {/* Line numbers */}
        <div
          className="select-none py-4 pl-4 pr-3 text-right font-mono text-xs leading-relaxed text-slate-600"
          style={{ minWidth: '3rem', userSelect: 'none' }}
          aria-hidden="true"
        >
          {code.split('\n').map((_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>

        {/* Code */}
        <pre className="flex-1 overflow-x-auto py-4 pr-4 text-sm leading-relaxed">
          <code ref={codeRef} className={`language-${language}`}>
            {code}
          </code>
        </pre>
      </div>
    </div>
  )
}
