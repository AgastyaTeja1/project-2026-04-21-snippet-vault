import {
  cn,
  formatDate,
  formatRelativeTime,
  truncate,
  getLanguageColor,
  sanitizeTagName,
  parseTagsInput,
} from '../../src/lib/utils'

describe('cn', () => {
  it('merges class names', () => {
    expect(cn('foo', 'bar')).toBe('foo bar')
  })

  it('handles conditional classes', () => {
    expect(cn('foo', false && 'bar', 'baz')).toBe('foo baz')
  })

  it('resolves tailwind conflicts', () => {
    expect(cn('p-2', 'p-4')).toBe('p-4')
  })
})

describe('truncate', () => {
  it('returns the string unchanged when shorter than limit', () => {
    expect(truncate('hello', 10)).toBe('hello')
  })

  it('truncates and appends ellipsis', () => {
    expect(truncate('hello world', 5)).toBe('hello...')
  })

  it('handles exact length', () => {
    expect(truncate('hello', 5)).toBe('hello')
  })
})

describe('getLanguageColor', () => {
  it('returns correct color for known languages', () => {
    expect(getLanguageColor('javascript')).toBe('#f7df1e')
    expect(getLanguageColor('typescript')).toBe('#3178c6')
    expect(getLanguageColor('python')).toBe('#3572A5')
    expect(getLanguageColor('rust')).toBe('#dea584')
  })

  it('returns a fallback color for unknown languages', () => {
    expect(getLanguageColor('unknown-lang')).toBe('#6b7280')
  })

  it('is case insensitive', () => {
    expect(getLanguageColor('JavaScript')).toBe('#f7df1e')
    expect(getLanguageColor('PYTHON')).toBe('#3572A5')
  })
})

describe('sanitizeTagName', () => {
  it('lowercases the tag', () => {
    expect(sanitizeTagName('JavaScript')).toBe('javascript')
  })

  it('replaces special chars with hyphens', () => {
    expect(sanitizeTagName('my tag!')).toBe('my-tag-')
  })

  it('collapses multiple hyphens', () => {
    expect(sanitizeTagName('a  b')).toBe('a-b')
  })

  it('trims whitespace', () => {
    expect(sanitizeTagName('  hello  ')).toBe('hello')
  })

  it('truncates to 30 characters', () => {
    const long = 'a'.repeat(40)
    expect(sanitizeTagName(long).length).toBeLessThanOrEqual(30)
  })
})

describe('parseTagsInput', () => {
  it('splits by comma', () => {
    expect(parseTagsInput('foo,bar,baz')).toEqual(['foo', 'bar', 'baz'])
  })

  it('filters empty tags', () => {
    expect(parseTagsInput('foo,,bar')).toEqual(['foo', 'bar'])
  })

  it('handles single tag', () => {
    expect(parseTagsInput('react')).toEqual(['react'])
  })

  it('handles spaces around commas', () => {
    const result = parseTagsInput('foo , bar , baz')
    expect(result).toEqual(['foo', 'bar', 'baz'])
  })
})

describe('formatDate', () => {
  it('returns a formatted date string', () => {
    const result = formatDate('2025-01-15T12:00:00Z')
    expect(result).toContain('Jan')
    expect(result).toContain('2025')
  })
})

describe('formatRelativeTime', () => {
  it('returns "just now" for very recent dates', () => {
    expect(formatRelativeTime(new Date().toISOString())).toBe('just now')
  })

  it('returns minutes ago for recent dates', () => {
    const fiveMinutesAgo = new Date(Date.now() - 5 * 60_000).toISOString()
    expect(formatRelativeTime(fiveMinutesAgo)).toBe('5m ago')
  })

  it('returns hours ago for older dates', () => {
    const threeHoursAgo = new Date(Date.now() - 3 * 60 * 60_000).toISOString()
    expect(formatRelativeTime(threeHoursAgo)).toBe('3h ago')
  })
})
