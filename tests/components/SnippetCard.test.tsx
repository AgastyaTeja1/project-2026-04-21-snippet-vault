/**
 * @jest-environment jsdom
 */
import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { SnippetCard } from '../../src/components/SnippetCard'
import type { Snippet } from '../../src/types'

// Mock Next.js router and navigation
jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn(), refresh: jest.fn() }),
  usePathname: () => '/',
  useSearchParams: () => new URLSearchParams(),
}))

jest.mock('next/link', () => {
  const MockLink = ({ children, href }: { children: React.ReactNode; href: string }) => (
    <a href={href}>{children}</a>
  )
  MockLink.displayName = 'MockLink'
  return MockLink
})

// Mock framer-motion to avoid animation complexity in tests
jest.mock('framer-motion', () => ({
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement> & { children?: React.ReactNode }) => <div {...props}>{children}</div>,
  },
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
}))

const mockSnippet: Snippet = {
  id: 'test-id-123',
  title: 'Array flatten utility',
  description: 'Recursively flattens nested arrays',
  language: 'javascript',
  code: 'const flatten = (arr) => arr.flat(Infinity)',
  shareToken: 'abc123token',
  createdAt: new Date(Date.now() - 60_000).toISOString(), // 1 minute ago
  updatedAt: new Date(Date.now() - 60_000).toISOString(),
  tags: ['utils', 'array'],
}

describe('SnippetCard', () => {
  it('renders the snippet title', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    expect(screen.getByText('Array flatten utility')).toBeInTheDocument()
  })

  it('renders the description', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    expect(screen.getByText('Recursively flattens nested arrays')).toBeInTheDocument()
  })

  it('renders language identifier', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    expect(screen.getByText('javascript')).toBeInTheDocument()
  })

  it('renders all tags', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    expect(screen.getByText('utils')).toBeInTheDocument()
    expect(screen.getByText('array')).toBeInTheDocument()
  })

  it('renders a link to the snippet detail page', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    const link = screen.getByRole('link')
    expect(link).toHaveAttribute('href', `/snippets/${mockSnippet.id}`)
  })

  it('renders code preview', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    const elements = screen.getAllByText(/flatten/)
    expect(elements.length).toBeGreaterThan(0)
    // At least one element should show the code preview
    const codePreview = elements.find((el) => el.tagName === 'PRE')
    expect(codePreview).toBeTruthy()
  })

  it('shows the copy button on hover (button exists in DOM)', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    const copyBtn = screen.getByRole('button', { name: /copy code/i })
    expect(copyBtn).toBeInTheDocument()
  })

  it('copies code to clipboard when copy button clicked', async () => {
    const mockClipboard = { writeText: jest.fn().mockResolvedValue(undefined) }
    Object.defineProperty(navigator, 'clipboard', { value: mockClipboard, writable: true })

    render(<SnippetCard snippet={mockSnippet} />)
    const copyBtn = screen.getByRole('button', { name: /copy code/i })
    fireEvent.click(copyBtn)

    await waitFor(() => {
      expect(mockClipboard.writeText).toHaveBeenCalledWith(mockSnippet.code)
    })
  })

  it('shows relative time', () => {
    render(<SnippetCard snippet={mockSnippet} />)
    expect(screen.getByText('1m ago')).toBeInTheDocument()
  })

  it('truncates many tags and shows overflow count', () => {
    const manyTagsSnippet: Snippet = {
      ...mockSnippet,
      tags: ['tag1', 'tag2', 'tag3', 'tag4', 'tag5', 'tag6'],
    }
    render(<SnippetCard snippet={manyTagsSnippet} />)
    expect(screen.getByText('+2')).toBeInTheDocument()
  })

  it('renders without description gracefully', () => {
    const noDesc: Snippet = { ...mockSnippet, description: '' }
    render(<SnippetCard snippet={noDesc} />)
    expect(screen.getByText('Array flatten utility')).toBeInTheDocument()
  })
})
