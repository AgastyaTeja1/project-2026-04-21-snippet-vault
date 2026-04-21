import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { getSnippetById, updateSnippet, deleteSnippet } from '@/lib/snippets'
import { checkRateLimit } from '@/lib/rateLimit'

const updateSchema = z.object({
  title: z.string().min(1).max(200).trim().optional(),
  description: z.string().max(500).trim().optional(),
  language: z.string().min(1).max(50).optional(),
  code: z.string().min(1).max(100_000).optional(),
  tags: z.array(z.string().max(30)).max(10).optional(),
})

function getIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

type RouteContext = { params: { id: string } }

export async function GET(_req: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  const snippet = getSnippetById(params.id)
  if (!snippet) {
    return NextResponse.json({ error: 'Snippet not found' }, { status: 404 })
  }
  return NextResponse.json(snippet)
}

export async function PUT(req: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  const ip = getIp(req)
  const { allowed } = checkRateLimit(ip)
  if (!allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, { status: 429 })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = updateSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation error', details: parsed.error.flatten() }, { status: 422 })
  }

  const snippet = updateSnippet(params.id, parsed.data)
  if (!snippet) {
    return NextResponse.json({ error: 'Snippet not found' }, { status: 404 })
  }
  return NextResponse.json(snippet)
}

export async function DELETE(_req: NextRequest, { params }: RouteContext): Promise<NextResponse> {
  const deleted = deleteSnippet(params.id)
  if (!deleted) {
    return NextResponse.json({ error: 'Snippet not found' }, { status: 404 })
  }
  return NextResponse.json({ success: true })
}
