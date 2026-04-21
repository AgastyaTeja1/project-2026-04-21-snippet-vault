const requests = new Map<string, { count: number; resetAt: number }>()

const RPM = parseInt(process.env.RATE_LIMIT_RPM || '60', 10)

export function checkRateLimit(ip: string): { allowed: boolean; remaining: number } {
  const now = Date.now()
  const windowMs = 60_000

  const entry = requests.get(ip)

  if (!entry || now > entry.resetAt) {
    requests.set(ip, { count: 1, resetAt: now + windowMs })
    return { allowed: true, remaining: RPM - 1 }
  }

  if (entry.count >= RPM) {
    return { allowed: false, remaining: 0 }
  }

  entry.count++
  return { allowed: true, remaining: RPM - entry.count }
}
