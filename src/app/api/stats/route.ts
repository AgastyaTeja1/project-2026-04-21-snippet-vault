import { NextResponse } from 'next/server'
import { getStats } from '@/lib/snippets'

export async function GET(): Promise<NextResponse> {
  try {
    const stats = getStats()
    return NextResponse.json(stats)
  } catch (error) {
    console.error('Failed to get stats:', error)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
