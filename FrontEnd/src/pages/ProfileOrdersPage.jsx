import { useEffect, useState } from 'react'

import { httpClient } from '../lib/httpClient'
import { useAuth } from '../lib/auth/AuthProvider'

export default function ProfileOrdersPage() {
  const { user } = useAuth()
  const tokenPayload = user

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [orders, setOrders] = useState([])

  useEffect(() => {
    let mounted = true

    async function loadOrders() {
      try {
        setLoading(true)
        setError(null)

        // Backend route can be wired later; placeholder keeps UI working.
        const res = await httpClient.get('/api/orders/me')

        if (!mounted) return
        setOrders(res?.items || res?.orders || res || [])
      } catch (e) {
        if (!mounted) return
        // Fallback: keep empty state instead of crashing the whole page.
        setError(e?.message || null)
        setOrders([])
      } finally {
        if (mounted) setLoading(false)
      }
    }

    loadOrders()

    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-sm font-medium text-slate-600 dark:text-slate-300">
          Loading your orders...
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">My Orders</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            View purchase history and order tracking.
          </p>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400">
          {orders.length} orders
        </div>
      </div>

      {/* Profile information */}
      <div className="rounded-3xl border border-black/5 bg-white/60 p-6 shadow-glass dark:border-white/10 dark:bg-black/30">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Profile</div>
            <div className="mt-1 text-lg font-semibold">Your account</div>
            <div className="mt-1 text-sm text-slate-600 dark:text-slate-300">
              Signed-in user details (from token)
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/5 bg-white/70 p-3 dark:border-white/10 dark:bg-black/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Role</div>
              <div className="mt-1 text-sm font-semibold">{tokenPayload?.role || 'user'}</div>
            </div>
            <div className="rounded-2xl border border-black/5 bg-white/70 p-3 dark:border-white/10 dark:bg-black/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">Email</div>
              <div className="mt-1 text-sm font-semibold">{tokenPayload?.email || '—'}</div>
            </div>
            <div className="rounded-2xl border border-black/5 bg-white/70 p-3 dark:border-white/10 dark:bg-black/20">
              <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">User ID</div>
              <div className="mt-1 text-sm font-semibold">{tokenPayload?.userId || tokenPayload?.sub || '—'}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="text-sm text-slate-600 dark:text-slate-300">
          Manage orders and track shipments.
        </div>
      </div>


      {error ? (
        <div className="rounded-2xl border border-red-400/40 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-200">
          {error}
        </div>
      ) : null}

      {orders.length === 0 ? (
        <div className="rounded-3xl border border-black/5 bg-white/60 p-6 shadow-glass dark:border-white/10 dark:bg-black/30">
          <div className="text-sm font-semibold">No orders yet</div>
          <div className="mt-2 text-sm text-slate-600 dark:text-slate-300">
            Once you place an order, it will appear here.
          </div>
        </div>
      ) : (
        <div className="grid gap-4">
          {orders.map((o) => (
            <div
              key={o._id || o.id}
              className="rounded-3xl border border-black/5 bg-white/60 p-5 shadow-glass dark:border-white/10 dark:bg-black/30"
            >
              <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                <div>
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Order</div>
                  <div className="mt-1 text-sm font-semibold">
                    {o._id || o.id}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {o.createdAt ? new Date(o.createdAt).toLocaleString() : '—'}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-xs font-semibold text-slate-500 dark:text-slate-400">Total</div>
                  <div className="mt-1 text-sm font-semibold">
                    {typeof o.total === 'number' ? `₹${o.total}` : o.total || '—'}
                  </div>
                  <div className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    Status: {o.status || '—'}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}


