import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]): string {
  return twMerge(clsx(inputs))
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(date)
}

export function formatRelativeTime(dateString: string): string {
  const now = new Date()
  const date = new Date(dateString)
  const diffMs = now.getTime() - date.getTime()
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)

  if (diffSecs < 60) return 'just now'
  if (diffMins < 60) return `${diffMins}m ago`
  if (diffHours < 24) return `${diffHours}h ago`
  if (diffDays < 7) return `${diffDays}d ago`
  return formatDate(dateString)
}

export function truncate(str: string, maxLength: number): string {
  if (str.length <= maxLength) return str
  return str.slice(0, maxLength) + '...'
}

export function getLanguageColor(language: string): string {
  const colors: Record<string, string> = {
    javascript: '#f7df1e',
    typescript: '#3178c6',
    python: '#3572A5',
    rust: '#dea584',
    go: '#00ADD8',
    java: '#b07219',
    c: '#555555',
    cpp: '#f34b7d',
    csharp: '#178600',
    ruby: '#701516',
    php: '#4F5D95',
    swift: '#F05138',
    kotlin: '#A97BFF',
    html: '#e34c26',
    css: '#563d7c',
    scss: '#c6538c',
    sql: '#e38c00',
    shell: '#89e051',
    bash: '#89e051',
    yaml: '#cb171e',
    json: '#292929',
    xml: '#0060ac',
    markdown: '#083fa1',
    dockerfile: '#384d54',
    graphql: '#e10098',
    plaintext: '#6b7280',
  }
  return colors[language.toLowerCase()] || '#6b7280'
}

export function sanitizeTagName(tag: string): string {
  return tag.trim().toLowerCase().replace(/[^a-z0-9-_]/g, '-').replace(/-+/g, '-').slice(0, 30)
}

export function parseTagsInput(input: string): string[] {
  return input
    .split(',')
    .map((t) => sanitizeTagName(t))
    .filter((t) => t.length > 0)
}
