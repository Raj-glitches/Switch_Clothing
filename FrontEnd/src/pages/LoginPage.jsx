import {
  useMemo,
  useState,
} from 'react'

import {
  Link,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import {
  login,
  loginWithGoogle,
  requestOtp,
  verifyOtp,
} from '../lib/authApi'

import { useAuth } from '../lib/auth/AuthProvider'

export default function LoginPage() {
  const navigate =
    useNavigate()

  const location =
    useLocation()

  const { refresh } =
    useAuth()

  const from =
    location?.state?.from
      ?.pathname || '/'

  const [tab, setTab] =
    useState('otp')

  const [email, setEmail] =
    useState('')

  const [password, setPassword] =
    useState('')

  const [mobile, setMobile] =
    useState('')

  const [otp, setOtp] =
    useState('')

  const [
    otpRequested,
    setOtpRequested,
  ] = useState(false)

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  const [debugOtp, setDebugOtp] =
    useState(null)

  const isDev =
    useMemo(() => {
      return import.meta.env.DEV
    }, [])

  function resetStates() {
    setError('')
    setOtp('')
    setDebugOtp(null)
  }

  /* =========================================
     EMAIL LOGIN
  ========================================= */

  async function onEmailLogin(
    e
  ) {
    e.preventDefault()

    resetStates()

    try {
      setLoading(true)

      await login({
        email,
        password,
      })

      refresh()

      navigate(from, {
        replace: true,
      })
    } catch (err) {
      setError(
        err?.message ||
          'Login failed'
      )
    } finally {
      setLoading(false)
    }
  }

  /* =========================================
     REQUEST OTP
  ========================================= */

  async function onRequestOtp(
    e
  ) {
    e.preventDefault()

    resetStates()

    if (
      mobile.trim().length < 10
    ) {
      setError(
        'Enter valid mobile number'
      )

      return
    }

    try {
      setLoading(true)

      const res =
        await requestOtp({
          mobile,
        })

      if (res?.otp) {
        setDebugOtp(res.otp)
      }

      setOtpRequested(true)
    } catch (err) {
      setError(
        err?.message ||
          'Failed to request OTP'
      )
    } finally {
      setLoading(false)
    }
  }

  /* =========================================
     VERIFY OTP
  ========================================= */

  async function onVerifyOtp(
    e
  ) {
    e.preventDefault()

    resetStates()

    if (otp.length < 6) {
      setError('Invalid OTP')
      return
    }

    try {
      setLoading(true)

      await verifyOtp({
        mobile,
        otp,
      })

      refresh()

      navigate(from, {
        replace: true,
      })
    } catch (err) {
      setError(
        err?.message ||
          'OTP verification failed'
      )
    } finally {
      setLoading(false)
    }
  }

  /* =========================================
     GOOGLE LOGIN
  ========================================= */

  async function onGoogleLogin() {
    resetStates()

    try {
      setLoading(true)

      const fakeIdToken = `dev:google-user:${encodeURIComponent(
        email ||
          'user@example.com'
      )}`

      await loginWithGoogle({
        idToken:
          fakeIdToken,
      })

      refresh()

      navigate(from, {
        replace: true,
      })
    } catch (err) {
      setError(
        err?.message ||
          'Google login failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-black/5 bg-white/70 p-8 shadow-glass dark:border-white/10 dark:bg-black/30">
        {/* HEADER */}
        <h1 className="text-3xl font-bold">
          Welcome Back
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Login to continue shopping.
        </p>

        {/* TABS */}
        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={() => {
              setTab('otp')
              setOtpRequested(
                false
              )
              resetStates()
            }}
            className={
              tab === 'otp'
                ? 'rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm font-semibold dark:border-white/10 dark:bg-black/30'
            }
          >
            OTP Login
          </button>

          <button
            type="button"
            onClick={() => {
              setTab('email')
              resetStates()
            }}
            className={
              tab === 'email'
                ? 'rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white'
                : 'rounded-xl border border-black/10 bg-white/70 px-4 py-2 text-sm font-semibold dark:border-white/10 dark:bg-black/30'
            }
          >
            Email Login
          </button>
        </div>

        {/* =====================================
            EMAIL LOGIN
        ===================================== */}

        {tab === 'email' ? (
          <form
            className="mt-6 space-y-4"
            onSubmit={
              onEmailLogin
            }
          >
            <input
              type="email"
              placeholder="Email"
              required
              value={email}
              onChange={(e) =>
                setEmail(
                  e.target.value
                )
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-black/30"
            />

            <input
              type="password"
              placeholder="Password"
              required
              value={password}
              onChange={(e) =>
                setPassword(
                  e.target.value
                )
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-black/30"
            />

            {error ? (
              <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={
                loading
              }
              className="w-full rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading
                ? 'Signing In...'
                : 'Sign In'}
            </button>
          </form>
        ) : (
          /* =====================================
              OTP LOGIN
          ===================================== */

          <form
            className="mt-6 space-y-4"
            onSubmit={
              otpRequested
                ? onVerifyOtp
                : onRequestOtp
            }
          >
            <input
              type="tel"
              placeholder="Mobile Number"
              required
              value={mobile}
              onChange={(e) =>
                setMobile(
                  e.target.value
                )
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-black/30"
            />

            {otpRequested ? (
              <input
                type="text"
                placeholder="Enter OTP"
                required
                value={otp}
                onChange={(e) =>
                  setOtp(
                    e.target.value
                  )
                }
                className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none focus:border-brand-500 dark:border-white/10 dark:bg-black/30"
              />
            ) : null}

            {debugOtp ? (
              <div className="rounded-xl bg-slate-100 px-4 py-3 text-xs dark:bg-white/5">
                Dev OTP:
                <span className="ml-2 font-mono font-bold">
                  {debugOtp}
                </span>
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
                {error}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={
                loading
              }
              className="w-full rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading
                ? otpRequested
                  ? 'Verifying...'
                  : 'Sending OTP...'
                : otpRequested
                ? 'Verify OTP'
                : 'Request OTP'}
            </button>
          </form>
        )}

        {/* DIVIDER */}
        <div className="mt-6 flex items-center gap-3">
          <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />

          <div className="text-xs text-slate-500">
            OR
          </div>

          <div className="h-px flex-1 bg-black/10 dark:bg-white/10" />
        </div>

        {/* GOOGLE LOGIN */}
        <button
          type="button"
          onClick={
            onGoogleLogin
          }
          disabled={loading}
          className="mt-6 w-full rounded-2xl border border-black/10 bg-white/70 px-5 py-3 text-sm font-semibold transition hover:bg-slate-50 dark:border-white/10 dark:bg-black/30 dark:hover:bg-white/5"
        >
          {loading
            ? 'Please wait...'
            : 'Continue with Google'}
        </button>

        {isDev ? (
          <div className="mt-3 text-center text-xs text-slate-500">
            Dev mode enabled
          </div>
        ) : null}

        {/* REGISTER */}
        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Don&apos;t have an
          account?{' '}
          <Link
            to="/register"
            className="font-semibold text-brand-600 hover:underline"
          >
            Register
          </Link>
        </div>
      </div>
    </div>
  )
}