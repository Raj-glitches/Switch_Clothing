import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  clearToken,
  getToken,
} from '../tokenStorage'

import {
  decodeJwtPayload,
  isTokenExpired,
} from './authUtils'

const AuthContext = createContext(null)

function computeAuthState(token) {
  if (!token) {
    return {
      isAuthenticated: false,
      user: null,
      role: null,
    }
  }

  const payload =
    decodeJwtPayload(token)

  if (!payload) {
    return {
      isAuthenticated: false,
      user: null,
      role: null,
    }
  }

  if (isTokenExpired(payload)) {
    clearToken()

    return {
      isAuthenticated: false,
      user: null,
      role: null,
    }
  }

  const role =
    payload?.role ||
    payload?.userRole ||
    payload?.user?.role ||
    'user'

  return {
    isAuthenticated: true,
    user: payload,
    role,
  }
}

function useAuthContext() {
  const context =
    useContext(AuthContext)

  if (!context) {
    throw new Error(
      'useAuth must be used within AuthProvider'
    )
  }

  return context
}

export function AuthProvider({
  children,
}) {
  const [token, setTokenState] =
    useState(() => getToken())

  useEffect(() => {
    function syncAuthState(e) {
      if (
        e.key === 'auth_token'
      ) {
        setTokenState(
          getToken()
        )
      }
    }

    window.addEventListener(
      'storage',
      syncAuthState
    )

    return () => {
      window.removeEventListener(
        'storage',
        syncAuthState
      )
    }
  }, [])

  const auth = useMemo(
    () => computeAuthState(token),
    [token]
  )

  const value = useMemo(
    () => ({
      ...auth,

      token,

      getToken: () => token,

      refresh: () => {
        setTokenState(
          getToken()
        )
      },

      logout: () => {
        clearToken()
        setTokenState(null)
      },
    }),
    [auth, token]
  )

  return (
    <AuthContext.Provider
      value={value}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth =
  useAuthContext