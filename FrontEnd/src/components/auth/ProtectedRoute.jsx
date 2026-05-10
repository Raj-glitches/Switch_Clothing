import {
  Navigate,
  useLocation,
} from 'react-router-dom'

import { useAuth } from '../../lib/auth/AuthProvider'

export function ProtectedRoute({
  children,
}) {
  const {
    isAuthenticated,
  } = useAuth()

  const location =
    useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    )
  }

  return children
}

export function AdminProtectedRoute({
  children,
}) {
  const {
    isAuthenticated,
    role,
  } = useAuth()

  const location =
    useLocation()

  if (!isAuthenticated) {
    return (
      <Navigate
        to="/login"
        replace
        state={{
          from: location,
        }}
      />
    )
  }

  if (role !== 'admin') {
    return (
      <Navigate
        to="/"
        replace
      />
    )
  }

  return children
}