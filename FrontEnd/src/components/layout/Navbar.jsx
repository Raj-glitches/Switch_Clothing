import {
  Link,
  NavLink,
  useNavigate,
} from 'react-router-dom'

import {
  useEffect,
  useState,
} from 'react'

import {
  useAuth,
} from '../../lib/auth/AuthProvider'

import {
  getCart,
  getWishlist,
} from '../../lib/cartWishlistApi'

export default function Navbar() {
  const navigate =
    useNavigate()

  const {
    isAuthenticated,
    role,
    logout,
  } = useAuth()

  const [
    cartCount,
    setCartCount,
  ] = useState(0)

  const [
    wishlistCount,
    setWishlistCount,
  ] = useState(0)

  useEffect(() => {
    if (isAuthenticated) {
      loadCounts()
    }
  }, [isAuthenticated])

  async function loadCounts() {
    try {
      const [
        cartRes,
        wishlistRes,
      ] = await Promise.all([
        getCart(),
        getWishlist(),
      ])

      setCartCount(
        cartRes?.items
          ?.length || 0
      )

      setWishlistCount(
        wishlistRes?.wishlist
          ?.length || 0
      )
    } catch (err) {
      console.error(err)
    }
  }

  function handleLogout() {
    logout()

    navigate('/login')
  }

  const linkClass = ({
    isActive,
  }) =>
    isActive
      ? 'text-brand-700 dark:text-brand-300 font-semibold'
      : 'text-slate-700/80 dark:text-slate-200/80 hover:text-slate-900 dark:hover:text-white'

  return (
    <nav className="sticky top-0 z-50 border-b border-black/5 bg-white/70 backdrop-blur-xl dark:border-white/10 dark:bg-black/50">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
        {/* LOGO */}
        <Link
          to="/"
          className="flex items-center gap-3"
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-brand-700 text-lg font-bold text-white shadow-lg">
            S
          </div>

          <div>
            <div className="text-sm font-bold tracking-wide">
              Switch Clothing
            </div>

            <div className="text-xs text-slate-500 dark:text-slate-400">
              Luxury Fashion
            </div>
          </div>
        </Link>

        {/* NAV LINKS */}
        <div className="hidden items-center gap-6 md:flex">
          <NavLink
            to="/products"
            className={
              linkClass
            }
          >
            Products
          </NavLink>

          {isAuthenticated ? (
            <>
              <NavLink
                to="/cart"
                className={
                  linkClass
                }
              >
                Cart
                {cartCount >
                0 ? (
                  <span className="ml-1 rounded-full bg-brand-600 px-2 py-0.5 text-xs text-white">
                    {
                      cartCount
                    }
                  </span>
                ) : null}
              </NavLink>

              <NavLink
                to="/wishlist"
                className={
                  linkClass
                }
              >
                Wishlist
                {wishlistCount >
                0 ? (
                  <span className="ml-1 rounded-full bg-pink-500 px-2 py-0.5 text-xs text-white">
                    {
                      wishlistCount
                    }
                  </span>
                ) : null}
              </NavLink>

              <NavLink
                to="/profile/orders"
                className={
                  linkClass
                }
              >
                Orders
              </NavLink>

              {role ===
              'admin' ? (
                <NavLink
                  to="/admin"
                  className={
                    linkClass
                  }
                >
                  Admin
                </NavLink>
              ) : null}

              <button
                onClick={
                  handleLogout
                }
                className="rounded-xl bg-red-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink
                to="/login"
                className={
                  linkClass
                }
              >
                Login
              </NavLink>

              <Link
                to="/register"
                className="rounded-xl bg-black px-4 py-2 text-sm font-semibold text-white dark:bg-white dark:text-black"
              >
                Register
              </Link>
            </>
          )}
        </div>

        {/* MOBILE */}
        <div className="flex items-center gap-3 md:hidden">
          <Link
            to="/cart"
            className="text-sm font-semibold"
          >
            Cart
          </Link>

          {role ===
          'admin' ? (
            <Link
              to="/admin"
              className="text-sm font-semibold"
            >
              Admin
            </Link>
          ) : null}
        </div>
      </div>
    </nav>
  )
}