import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { listSnippets, createSnippet } from '@/lib/snippets'
import { checkRateLimit } from '@/lib/rateLimit'

const createSchema = z.object({
  title: z.string().min(1).max(200).trim(),
  description: z.string().max(500).trim().optional().default(''),
  language: z.string().min(1).max(50),
  code: z.string().min(1).max(100_000),
  tags: z.array(z.string().max(30)).max(10).optional().default([]),
})

function getIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function GET(req: NextRequest): Promise<NextResponse> {
  const { searchParams } = req.nextUrl
  const search = searchParams.get('search') || ''
  const tag = searchParams.get('tag') || ''
  const language = searchParams.get('language') || ''
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10))
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get('limit') || '12', 10)))

  try {
    const result = listSnippets({ search, tag, language, page, limit })
    return NextResponse.json(result)
  } catch (error) {
    console.error('Failed to list snippets:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest): Promise<NextResponse> {
  const ip = getIp(req)
  const { allowed, remaining } = checkRateLimit(ip)

  if (!allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded' }, {
      status: 429,
      headers: { 'X-RateLimit-Remaining': '0' },
    })
  }

  let body: unknown
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const parsed = createSchema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation error', details: parsed.error.flatten() }, { status: 422 })
  }

  try {
    const snippet = createSnippet(parsed.data)
    return NextResponse.json(snippet, {
      status: 201,
      headers: { 'X-RateLimit-Remaining': String(remaining) },
    })
  } catch (error) {
    console.error('Failed to create snippet:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
