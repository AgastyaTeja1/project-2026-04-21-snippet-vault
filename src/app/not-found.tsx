import Link from 'next/link'
import { ArrowLeft, Search } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center gap-6 text-center">
      <div className="text-8xl font-black text-slate-800">404</div>
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Page not found</h1>
        <p className="mt-2 text-slate-400">
          The snippet or page you&apos;re looking for doesn&apos;t exist.
        </p>
      </div>
      <div className="flex gap-3">
        <Link href="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" />
          Back to Vault
        </Link>
        <Link href="/" className="btn-ghost">
          <Search className="h-4 w-4" />
          Search snippets
        </Link>
      </div>
    </div>
  )
}
