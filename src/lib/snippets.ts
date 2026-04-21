import { v4 as uuidv4 } from 'uuid'
import { getDb } from './db'
import type {
  Snippet,
  SnippetRow,
  CreateSnippetInput,
  UpdateSnippetInput,
  ListSnippetsParams,
  PaginatedSnippets,
  Tag,
  Stats,
} from '@/types'

function rowToSnippet(row: SnippetRow, tags: string[]): Snippet {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    language: row.language,
    code: row.code,
    shareToken: row.share_token,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    tags,
  }
}

function getTagsForSnippet(snippetId: string): string[] {
  const db = getDb()
  const rows = db
    .prepare(
      `SELECT t.name FROM tags t
       JOIN snippet_tags st ON st.tag_id = t.id
       WHERE st.snippet_id = ?
       ORDER BY t.name ASC`
    )
    .all(snippetId) as Array<{ name: string }>
  return rows.map((r) => r.name)
}

function syncTags(snippetId: string, tagNames: string[]): void {
  const db = getDb()
  db.prepare('DELETE FROM snippet_tags WHERE snippet_id = ?').run(snippetId)

  for (const name of tagNames) {
    const trimmed = name.trim().toLowerCase()
    if (!trimmed) continue

    db.prepare('INSERT OR IGNORE INTO tags (name) VALUES (?)').run(trimmed)
    const tag = db.prepare('SELECT id FROM tags WHERE name = ? COLLATE NOCASE').get(trimmed) as {
      id: number
    }
    if (tag) {
      db.prepare('INSERT OR IGNORE INTO snippet_tags (snippet_id, tag_id) VALUES (?, ?)').run(
        snippetId,
        tag.id
      )
    }
  }
}

export function listSnippets(params: ListSnippetsParams = {}): PaginatedSnippets {
  const db = getDb()
  const { search = '', tag = '', language = '', page = 1, limit = 12 } = params
  const offset = (page - 1) * limit

  let where = '1=1'
  const bindings: (string | number)[] = []

  if (search) {
    where += ` AND (s.title LIKE ? OR s.description LIKE ? OR s.code LIKE ?)`
    const like = `%${search}%`
    bindings.push(like, like, like)
  }

  if (language) {
    where += ` AND s.language = ?`
    bindings.push(language)
  }

  if (tag) {
    where += ` AND EXISTS (
      SELECT 1 FROM snippet_tags st
      JOIN tags t ON t.id = st.tag_id
      WHERE st.snippet_id = s.id AND t.name = ? COLLATE NOCASE
    )`
    bindings.push(tag)
  }

  const countRow = db
    .prepare(`SELECT COUNT(*) as count FROM snippets s WHERE ${where}`)
    .get(...bindings) as { count: number }
  const total = countRow.count

  const rows = db
    .prepare(
      `SELECT s.* FROM snippets s
       WHERE ${where}
       ORDER BY s.created_at DESC
       LIMIT ? OFFSET ?`
    )
    .all(...bindings, limit, offset) as SnippetRow[]

  const snippets = rows.map((row) => rowToSnippet(row, getTagsForSnippet(row.id)))

  return {
    snippets,
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  }
}

export function getSnippetById(id: string): Snippet | null {
  const db = getDb()
  const row = db.prepare('SELECT * FROM snippets WHERE id = ?').get(id) as SnippetRow | undefined
  if (!row) return null
  return rowToSnippet(row, getTagsForSnippet(id))
}

export function getSnippetByShareToken(token: string): Snippet | null {
  const db = getDb()
  const row = db
    .prepare('SELECT * FROM snippets WHERE share_token = ?')
    .get(token) as SnippetRow | undefined
  if (!row) return null
  return rowToSnippet(row, getTagsForSnippet(row.id))
}

export function createSnippet(input: CreateSnippetInput): Snippet {
  const db = getDb()
  const id = uuidv4()
  const shareToken = uuidv4().replace(/-/g, '').slice(0, 12)
  const now = new Date().toISOString()

  db.prepare(
    `INSERT INTO snippets (id, title, description, language, code, share_token, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
  ).run(id, input.title, input.description || '', input.language, input.code, shareToken, now, now)

  if (input.tags && input.tags.length > 0) {
    syncTags(id, input.tags)
  }

  return getSnippetById(id)!
}

export function updateSnippet(id: string, input: UpdateSnippetInput): Snippet | null {
  const db = getDb()
  const existing = getSnippetById(id)
  if (!existing) return null

  const now = new Date().toISOString()
  const updates: string[] = []
  const values: (string | number)[] = []

  if (input.title !== undefined) {
    updates.push('title = ?')
    values.push(input.title)
  }
  if (input.description !== undefined) {
    updates.push('description = ?')
    values.push(input.description)
  }
  if (input.language !== undefined) {
    updates.push('language = ?')
    values.push(input.language)
  }
  if (input.code !== undefined) {
    updates.push('code = ?')
    values.push(input.code)
  }

  if (updates.length > 0) {
    updates.push('updated_at = ?')
    values.push(now, id)
    db.prepare(`UPDATE snippets SET ${updates.join(', ')} WHERE id = ?`).run(...values)
  }

  if (input.tags !== undefined) {
    syncTags(id, input.tags)
  }

  return getSnippetById(id)
}

export function deleteSnippet(id: string): boolean {
  const db = getDb()
  const result = db.prepare('DELETE FROM snippets WHERE id = ?').run(id)
  return result.changes > 0
}

export function getAllTags(): Tag[] {
  const db = getDb()
  const rows = db
    .prepare(
      `SELECT t.id, t.name, COUNT(st.snippet_id) as count
       FROM tags t
       LEFT JOIN snippet_tags st ON st.tag_id = t.id
       GROUP BY t.id
       HAVING count > 0
       ORDER BY count DESC, t.name ASC`
    )
    .all() as Array<{ id: number; name: string; count: number }>
  return rows
}

export function getStats(): Stats {
  const db = getDb()

  const totalRow = db.prepare('SELECT COUNT(*) as count FROM snippets').get() as { count: number }
  const tagRow = db
    .prepare(
      'SELECT COUNT(DISTINCT tag_id) as count FROM snippet_tags'
    )
    .get() as { count: number }

  const languages = db
    .prepare(
      `SELECT language, COUNT(*) as count FROM snippets
       GROUP BY language ORDER BY count DESC LIMIT 10`
    )
    .all() as Array<{ language: string; count: number }>

  const recentRows = db
    .prepare('SELECT * FROM snippets ORDER BY created_at DESC LIMIT 5')
    .all() as SnippetRow[]

  const recentSnippets = recentRows.map((row) => rowToSnippet(row, getTagsForSnippet(row.id)))

  return {
    totalSnippets: totalRow.count,
    totalTags: tagRow.count,
    languages,
    recentSnippets,
  }
}
