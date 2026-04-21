'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookMarked, Plus, BarChart3, Menu, X } from 'lucide-react'
import { useState } from 'react'
import { cn } from '@/lib/utils'

export function Navbar() {
  const pathname = usePathname()
  const [menuOpen, setMenuOpen] = useState(false)

  const links = [
    { href: '/', label: 'Snippets', icon: BookMarked },
    { href: '/stats', label: 'Stats', icon: BarChart3 },
  ]

  return (
    <nav
      className="sticky top-0 z-50 border-b backdrop-blur-md"
      style={{
        background: 'rgba(15, 15, 26, 0.8)',
        borderColor: 'var(--border)',
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <Link
          href="/"
          className="flex items-center gap-2 text-lg font-bold transition-opacity hover:opacity-80"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-sky-500 to-indigo-600 shadow-lg">
            <BookMarked className="h-4 w-4 text-white" />
          </div>
          <span className="gradient-text">Snippet Vault</span>
        </Link>

        {/* Desktop nav */}
        <div className="hidden items-center gap-1 sm:flex">
          {links.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200',
                pathname === href
                  ? 'bg-sky-500/10 text-sky-400'
                  : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          ))}
        </div>

        {/* New snippet button + mobile menu */}
        <div className="flex items-center gap-2">
          <Link
            href="/snippets/new"
            className="btn-primary hidden sm:inline-flex"
            aria-label="Create new snippet"
          >
            <Plus className="h-4 w-4" />
            New Snippet
          </Link>

          {/* Mobile menu toggle */}
          <button
            className="btn-ghost sm:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label="Toggle menu"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {menuOpen && (
        <div
          className="border-t px-4 py-3 sm:hidden"
          style={{ borderColor: 'var(--border)', background: 'rgba(15, 15, 26, 0.95)' }}
        >
          <div className="flex flex-col gap-1">
            {links.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setMenuOpen(false)}
                className={cn(
                  'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium',
                  pathname === href ? 'bg-sky-500/10 text-sky-400' : 'text-slate-400'
                )}
              >
                <Icon className="h-4 w-4" />
                {label}
              </Link>
            ))}
            <Link
              href="/snippets/new"
              onClick={() => setMenuOpen(false)}
              className="btn-primary mt-2 justify-center"
            >
              <Plus className="h-4 w-4" />
              New Snippet
            </Link>
          </div>
        </div>
      )}
    </nav>
  )
}
