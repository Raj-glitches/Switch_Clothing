import {
  getToken,
  clearToken,
} from './tokenStorage'

const API_BASE_URL =
  import.meta.env.VITE_API_URL ||
  'http://localhost:5000'

function buildHeaders(customHeaders = {}) {
  const headers = {
    'Content-Type': 'application/json',
    ...customHeaders,
  }

  const token = getToken()

  if (token) {
    headers.Authorization = `Bearer ${token}`
  }

  return headers
}

async function httpFetch(
  path,
  {
    method = 'GET',
    body,
    headers,
  } = {}
) {
  try {
    const response = await fetch(
      `${API_BASE_URL}${path}`,
      {
        method,
        credentials: 'include',
        headers: buildHeaders(headers),
        body:
          body !== undefined
            ? JSON.stringify(body)
            : undefined,
      }
    )

    if (
      response.status === 401 ||
      response.status === 403
    ) {
      clearToken()
    }

    const contentType =
      response.headers.get('content-type') || ''

    let data = null

    if (
      contentType.includes(
        'application/json'
      )
    ) {
      data = await response.json()
    } else {
      data = await response.text()
    }

    if (!response.ok) {
      const message =
        data?.message ||
        data?.error ||
        response.statusText ||
        'Something went wrong'

      const error = new Error(message)

      error.status = response.status
      error.data = data

      throw error
    }

    return data
  } catch (error) {
    console.error(
      'HTTP CLIENT ERROR:',
      error
    )

    throw error
  }
}

export const httpClient = {
  get: (path, opts) =>
    httpFetch(path, {
      ...opts,
      method: 'GET',
    }),

  post: (path, body, opts) =>
    httpFetch(path, {
      ...opts,
      method: 'POST',
      body,
    }),

  put: (path, body, opts) =>
    httpFetch(path, {
      ...opts,
      method: 'PUT',
      body,
    }),

  patch: (path, body, opts) =>
    httpFetch(path, {
      ...opts,
      method: 'PATCH',
      body,
    }),

  del: (path, opts) =>
    httpFetch(path, {
      ...opts,
      method: 'DELETE',
    }),
}