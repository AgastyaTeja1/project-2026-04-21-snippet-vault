import { NextRequest, NextResponse } from 'next/server'
import { getSnippetByShareToken } from '@/lib/snippets'

type RouteContext = { params: { token: string } }

export async function GET(_req: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  const snippet = getSnippetByShareToken(params.token)
  if (!snippet) {
    return NextResponse.json({ error: 'Snippet not found' }, { status: 404 })
  }
  return NextResponse.json(snippet)
}
