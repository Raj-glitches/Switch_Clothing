import { httpClient } from './httpClient'
import { setToken, clearToken } from './tokenStorage'

function storeIfToken(res) {
  const token =
    res?.token ||
    res?.accessToken ||
    res?.jwt

  if (token) {
    setToken(token)
  }

  return token
}

export async function login({ email, password }) {
  const res = await httpClient.post(
    '/api/auth/login',
    {
      email,
      password,
    }
  )

  storeIfToken(res)

  return res
}

export async function register(payload) {
  const res = await httpClient.post(
    '/api/auth/register',
    payload
  )

  storeIfToken(res)

  return res
}

export async function requestOtp({ mobile }) {
  return httpClient.post(
    '/api/auth/login/otp',
    {
      mobile,
    }
  )
}

export async function verifyOtp({ mobile, otp }) {
  const res = await httpClient.post(
    '/api/auth/login/otp',
    {
      mobile,
      otp,
    }
  )

  storeIfToken(res)

  return res
}

export async function loginWithGoogle({ idToken }) {
  const res = await httpClient.post(
    '/api/auth/login/google',
    {
      idToken,
    }
  )

  storeIfToken(res)

  return res
}

export async function getMe() {
  return httpClient.get('/api/auth/me')
}

export async function logout() {
  clearToken()
}