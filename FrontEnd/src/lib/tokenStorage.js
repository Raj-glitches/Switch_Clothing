const TOKEN_KEY = 'auth_token'

function isBrowser() {
  return typeof window !== 'undefined'
}

export function getToken() {
  if (!isBrowser()) return null

  return localStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (!isBrowser()) return

  if (!token) {
    localStorage.removeItem(TOKEN_KEY)
    return
  }

  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  if (!isBrowser()) return

  localStorage.removeItem(TOKEN_KEY)
}