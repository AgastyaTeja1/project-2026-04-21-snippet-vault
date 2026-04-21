/**
 * Tests for the snippet data-access layer using an in-memory SQLite database.
 */
import { resetDb } from '../../src/lib/db'
import {
  createSnippet,
  getSnippetById,
  getSnippetByShareToken,
  listSnippets,
  updateSnippet,
  deleteSnippet,
  getAllTags,
  getStats,
} from '../../src/lib/snippets'

// Use :memory: database for all tests
process.env.DATABASE_PATH = ':memory:'

beforeEach(() => {
  resetDb()
})

describe('createSnippet', () => {
  it('creates a snippet with all fields', () => {
    const snippet = createSnippet({
      title: 'Hello World',
      description: 'A basic snippet',
      language: 'javascript',
      code: 'console.log("hello")',
      tags: ['demo', 'js'],
    })

    expect(snippet.id).toBeTruthy()
    expect(snippet.title).toBe('Hello World')
    expect(snippet.description).toBe('A basic snippet')
    expect(snippet.language).toBe('javascript')
    expect(snippet.code).toBe('console.log("hello")')
    expect(snippet.tags).toEqual(['demo', 'js'])
    expect(snippet.shareToken).toBeTruthy()
    expect(snippet.shareToken.length).toBe(12)
    expect(snippet.createdAt).toBeTruthy()
    expect(snippet.updatedAt).toBeTruthy()
  })

  it('creates a snippet without optional fields', () => {
    const snippet = createSnippet({
      title: 'Minimal',
      language: 'python',
      code: 'print("hi")',
    })

    expect(snippet.description).toBe('')
    expect(snippet.tags).toEqual([])
  })

  it('generates unique IDs for each snippet', () => {
    const s1 = createSnippet({ title: 'S1', language: 'javascript', code: 'x = 1' })
    const s2 = createSnippet({ title: 'S2', language: 'javascript', code: 'x = 2' })
    expect(s1.id).not.toBe(s2.id)
    expect(s1.shareToken).not.toBe(s2.shareToken)
  })
})

describe('getSnippetById', () => {
  it('returns the snippet for a valid id', () => {
    const created = createSnippet({ title: 'Test', language: 'rust', code: 'fn main() {}' })
    const found = getSnippetById(created.id)
    expect(found).not.toBeNull()
    expect(found!.id).toBe(created.id)
  })

  it('returns null for non-existent id', () => {
    expect(getSnippetById('does-not-exist')).toBeNull()
  })
})

describe('getSnippetByShareToken', () => {
  it('returns snippet by share token', () => {
    const created = createSnippet({ title: 'Shared', language: 'go', code: 'package main' })
    const found = getSnippetByShareToken(created.shareToken)
    expect(found).not.toBeNull()
    expect(found!.id).toBe(created.id)
  })

  it('returns null for invalid token', () => {
    expect(getSnippetByShareToken('badtoken')).toBeNull()
  })
})

describe('listSnippets', () => {
  beforeEach(() => {
    createSnippet({ title: 'Alpha script', language: 'javascript', code: 'var x = 1', tags: ['utils'] })
    createSnippet({ title: 'Beta function', language: 'typescript', code: 'const y: number = 2', tags: ['utils', 'typing'] })
    createSnippet({ title: 'Gamma helper', language: 'python', code: 'def helper(): pass', tags: ['python'] })
  })

  it('returns all snippets when no filters', () => {
    const result = listSnippets()
    expect(result.total).toBe(3)
    expect(result.snippets).toHaveLength(3)
  })

  it('filters by search term in title', () => {
    const result = listSnippets({ search: 'Alpha' })
    expect(result.total).toBe(1)
    expect(result.snippets[0].title).toBe('Alpha script')
  })

  it('filters by search term in code', () => {
    const result = listSnippets({ search: 'const y' })
    expect(result.total).toBe(1)
    expect(result.snippets[0].language).toBe('typescript')
  })

  it('filters by language', () => {
    const result = listSnippets({ language: 'python' })
    expect(result.total).toBe(1)
    expect(result.snippets[0].language).toBe('python')
  })

  it('filters by tag', () => {
    const result = listSnippets({ tag: 'utils' })
    expect(result.total).toBe(2)
  })

  it('returns paginated results', () => {
    const page1 = listSnippets({ page: 1, limit: 2 })
    expect(page1.snippets).toHaveLength(2)
    expect(page1.totalPages).toBe(2)

    const page2 = listSnippets({ page: 2, limit: 2 })
    expect(page2.snippets).toHaveLength(1)
  })

  it('returns correct pagination metadata', () => {
    const result = listSnippets({ page: 1, limit: 12 })
    expect(result.page).toBe(1)
    expect(result.limit).toBe(12)
    expect(result.totalPages).toBe(1)
  })
})

describe('updateSnippet', () => {
  it('updates title and code', () => {
    const original = createSnippet({ title: 'Old Title', language: 'javascript', code: 'old code' })
    const updated = updateSnippet(original.id, { title: 'New Title', code: 'new code' })

    expect(updated).not.toBeNull()
    expect(updated!.title).toBe('New Title')
    expect(updated!.code).toBe('new code')
    expect(updated!.language).toBe('javascript') // unchanged
  })

  it('updates tags', () => {
    const s = createSnippet({ title: 'T', language: 'python', code: 'x=1', tags: ['old'] })
    const updated = updateSnippet(s.id, { tags: ['new', 'fresh'] })
    expect(updated!.tags).toEqual(expect.arrayContaining(['new', 'fresh']))
    expect(updated!.tags).not.toContain('old')
  })

  it('returns null for non-existent snippet', () => {
    expect(updateSnippet('ghost-id', { title: 'X' })).toBeNull()
  })
})

describe('deleteSnippet', () => {
  it('deletes an existing snippet', () => {
    const s = createSnippet({ title: 'To Delete', language: 'go', code: 'package main' })
    expect(deleteSnippet(s.id)).toBe(true)
    expect(getSnippetById(s.id)).toBeNull()
  })

  it('returns false for non-existent snippet', () => {
    expect(deleteSnippet('does-not-exist')).toBe(false)
  })
})

describe('getAllTags', () => {
  it('returns tags with counts', () => {
    createSnippet({ title: 'A', language: 'javascript', code: 'x', tags: ['alpha', 'shared'] })
    createSnippet({ title: 'B', language: 'python', code: 'y', tags: ['beta', 'shared'] })

    const tags = getAllTags()
    const shared = tags.find((t) => t.name === 'shared')
    expect(shared).toBeDefined()
    expect(shared!.count).toBe(2)
  })

  it('returns empty array when no snippets', () => {
    expect(getAllTags()).toEqual([])
  })
})

describe('getStats', () => {
  it('returns correct statistics', () => {
    createSnippet({ title: 'JS', language: 'javascript', code: 'x', tags: ['js'] })
    createSnippet({ title: 'PY', language: 'python', code: 'y', tags: ['py'] })
    createSnippet({ title: 'JS2', language: 'javascript', code: 'z', tags: ['js', 'utils'] })

    const stats = getStats()
    expect(stats.totalSnippets).toBe(3)
    expect(stats.totalTags).toBe(3)
    expect(stats.languages).toHaveLength(2)
    expect(stats.recentSnippets.length).toBeGreaterThan(0)

    const jsLang = stats.languages.find((l) => l.language === 'javascript')
    expect(jsLang!.count).toBe(2)
  })
})
