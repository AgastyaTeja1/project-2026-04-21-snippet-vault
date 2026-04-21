export interface Snippet {
  id: string
  title: string
  description: string
  language: string
  code: string
  shareToken: string
  createdAt: string
  updatedAt: string
  tags: string[]
}

export interface SnippetRow {
  id: string
  title: string
  description: string
  language: string
  code: string
  share_token: string
  created_at: string
  updated_at: string
}

export interface Tag {
  id: number
  name: string
  count: number
}

export interface Stats {
  totalSnippets: number
  totalTags: number
  languages: Array<{ language: string; count: number }>
  recentSnippets: Snippet[]
}

export interface CreateSnippetInput {
  title: string
  description?: string
  language: string
  code: string
  tags?: string[]
}

export interface UpdateSnippetInput {
  title?: string
  description?: string
  language?: string
  code?: string
  tags?: string[]
}

export interface ListSnippetsParams {
  search?: string
  tag?: string
  language?: string
  page?: number
  limit?: number
}

export interface PaginatedSnippets {
  snippets: Snippet[]
  total: number
  page: number
  limit: number
  totalPages: number
}

export type SupportedLanguage =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'rust'
  | 'go'
  | 'java'
  | 'c'
  | 'cpp'
  | 'csharp'
  | 'ruby'
  | 'php'
  | 'swift'
  | 'kotlin'
  | 'html'
  | 'css'
  | 'scss'
  | 'sql'
  | 'shell'
  | 'bash'
  | 'yaml'
  | 'json'
  | 'xml'
  | 'markdown'
  | 'dockerfile'
  | 'graphql'
  | 'plaintext'

export const SUPPORTED_LANGUAGES: Array<{ value: SupportedLanguage; label: string }> = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'rust', label: 'Rust' },
  { value: 'go', label: 'Go' },
  { value: 'java', label: 'Java' },
  { value: 'c', label: 'C' },
  { value: 'cpp', label: 'C++' },
  { value: 'csharp', label: 'C#' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'php', label: 'PHP' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
  { value: 'scss', label: 'SCSS' },
  { value: 'sql', label: 'SQL' },
  { value: 'shell', label: 'Shell' },
  { value: 'bash', label: 'Bash' },
  { value: 'yaml', label: 'YAML' },
  { value: 'json', label: 'JSON' },
  { value: 'xml', label: 'XML' },
  { value: 'markdown', label: 'Markdown' },
  { value: 'dockerfile', label: 'Dockerfile' },
  { value: 'graphql', label: 'GraphQL' },
  { value: 'plaintext', label: 'Plain Text' },
]
