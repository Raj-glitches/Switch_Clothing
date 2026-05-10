export function decodeJwtPayload(token) {
  try {
    if (!token || typeof token !== 'string') return null
    const parts = token.split('.')
    if (parts.length < 2) return null

    const payloadB64 = parts[1]
    const base64 = payloadB64.replace(/-/g, '+').replace(/_/g, '/')
    const jsonPayload = decodeURIComponent(
      atob(base64)
        .split('')
        .map((c) => `%${c.charCodeAt(0).toString(16).padStart(2, '0')}`)
        .join('')
    )

    return JSON.parse(jsonPayload)
  } catch {
    return null
  }
}

export function isTokenExpired(payload) {
  // exp is seconds since epoch
  const exp = payload?.exp
  if (!exp) return false
  const nowSec = Math.floor(Date.now() / 1000)
  return nowSec >= exp
}

