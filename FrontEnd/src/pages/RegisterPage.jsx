import {
  useState,
} from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import {
  register,
} from '../lib/authApi'

export default function RegisterPage() {
  const navigate =
    useNavigate()

  const [formData, setFormData] =
    useState({
      email: '',
      mobile: '',
      password: '',
      confirmPassword: '',
    })

  const [loading, setLoading] =
    useState(false)

  const [error, setError] =
    useState('')

  function handleChange(e) {
    setFormData({
      ...formData,
      [e.target.name]:
        e.target.value,
    })
  }

  async function handleSubmit(
    e
  ) {
    e.preventDefault()

    setError('')

    if (
      formData.password !==
      formData.confirmPassword
    ) {
      setError(
        'Passwords do not match'
      )

      return
    }

    if (
      formData.password.length <
      6
    ) {
      setError(
        'Password must be at least 6 characters'
      )

      return
    }

    try {
      setLoading(true)

      await register({
        email:
          formData.email,
        mobile:
          formData.mobile,
        password:
          formData.password,
      })

      navigate('/')
    } catch (err) {
      setError(
        err?.message ||
          'Registration failed'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-10">
      <div className="rounded-3xl border border-black/5 bg-white/70 p-8 shadow-glass dark:border-white/10 dark:bg-black/30">
        <h1 className="text-3xl font-bold">
          Create Account
        </h1>

        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Join SwitchWear fashion.
        </p>

        <form
          className="mt-6 space-y-4"
          onSubmit={
            handleSubmit
          }
        >
          {/* Email */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Email
            </label>

            <input
              type="email"
              name="email"
              required
              value={
                formData.email
              }
              onChange={
                handleChange
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
              placeholder="Enter email"
            />
          </div>

          {/* Mobile */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Mobile
            </label>

            <input
              type="tel"
              name="mobile"
              required
              value={
                formData.mobile
              }
              onChange={
                handleChange
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
              placeholder="Enter mobile"
            />
          </div>

          {/* Password */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Password
            </label>

            <input
              type="password"
              name="password"
              required
              value={
                formData.password
              }
              onChange={
                handleChange
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
              placeholder="Enter password"
            />
          </div>

          {/* Confirm Password */}
          <div>
            <label className="mb-1 block text-sm font-medium">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              required
              value={
                formData.confirmPassword
              }
              onChange={
                handleChange
              }
              className="w-full rounded-2xl border border-black/10 bg-white/70 px-4 py-3 outline-none dark:border-white/10 dark:bg-black/30"
              placeholder="Confirm password"
            />
          </div>

          {/* Error */}
          {error ? (
            <div className="rounded-xl bg-red-100 px-4 py-3 text-sm text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          ) : null}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-brand-600 px-5 py-3 text-sm font-semibold text-white shadow-glass disabled:opacity-60"
          >
            {loading
              ? 'Creating Account...'
              : 'Create Account'}
          </button>
        </form>

        {/* Login Link */}
        <div className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-brand-600"
          >
            Login
          </Link>
        </div>
      </div>
    </div>
  )
}