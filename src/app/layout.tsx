import type { Metadata } from 'next'
import './globals.css'
import { Navbar } from '@/components/Navbar'

export const metadata: Metadata = {
  title: 'Snippet Vault — Code Snippet Manager',
  description: 'Beautiful code snippet manager with syntax highlighting, tags, full-text search, and shareable public links',
  keywords: ['code snippets', 'developer tools', 'syntax highlighting', 'code sharing'],
  openGraph: {
    title: 'Snippet Vault',
    description: 'Your personal code snippet library',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="min-h-screen" style={{ background: 'var(--bg-primary)' }}>
        <div className="relative min-h-screen">
          {/* Background gradient blobs */}
          <div
            className="pointer-events-none fixed inset-0 overflow-hidden"
            aria-hidden="true"
          >
            <div className="absolute -top-40 -right-40 h-80 w-80 rounded-full bg-sky-500/10 blur-3xl" />
            <div className="absolute top-1/3 -left-20 h-60 w-60 rounded-full bg-indigo-500/10 blur-3xl" />
            <div className="absolute bottom-20 right-1/4 h-40 w-40 rounded-full bg-purple-500/8 blur-2xl" />
          </div>

          <Navbar />
          <main className="relative mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            {children}
          </main>
        </div>
      </body>
    </html>
  )
}
