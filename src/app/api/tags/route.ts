import { NextResponse } from 'next/server'
import { getAllTags } from '@/lib/snippets'

export async function GET(): Promise<NextResponse> {
  try {
    const tags = getAllTags()
    return NextResponse.json(tags)
  } catch (error) {
    console.error('Failed to get tags:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
