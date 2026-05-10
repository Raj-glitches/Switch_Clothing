  import {
    useEffect,
    useMemo,
    useState,
  } from 'react'

  import {
    Navigate,
    Route,
    Routes,
    useLocation,
  } from 'react-router-dom'

  import {
    AnimatePresence,
    motion,
  } from 'framer-motion'

  import Navbar from './components/layout/Navbar'
  import Footer from './components/layout/Footer'

  import HomePage from './pages/HomePage.jsx'
  import ProductListPage from './pages/ProductListPage.jsx'
  import ProductDetailsPage from './pages/ProductDetailsPage.jsx'
  import CartPage from './pages/CartPage.jsx'
  import WishlistPage from './pages/WishlistPage.jsx'
  import CheckoutPage from './pages/CheckoutPage.jsx'
  import ProfileOrdersPage from './pages/ProfileOrdersPage.jsx'
  import TrackOrderPage from './pages/TrackOrderPage.jsx'
  import AdminDashboardPage from './pages/AdminDashboardPage.jsx'
  import LoginPage from './pages/LoginPage.jsx'
  import RegisterPage from './pages/RegisterPage.jsx'

  import {
    AuthProvider,
    useAuth,
  } from './lib/auth/AuthProvider'

  import {
    ProtectedRoute,
    AdminProtectedRoute,
  } from './components/auth/ProtectedRoute'

  function getInitialTheme() {
    if (
      typeof window ===
      'undefined'
    ) {
      return 'light'
    }

    const stored =
      localStorage.getItem(
        'theme'
      )

    if (
      stored === 'dark' ||
      stored === 'light'
    ) {
      return stored
    }

    const prefersDark =
      window.matchMedia?.(
        '(prefers-color-scheme: dark)'
      ).matches

    return prefersDark
      ? 'dark'
      : 'light'
  }

  function ScrollToTop() {
    const { pathname } =
      useLocation()

    useEffect(() => {
      window.scrollTo(0, 0)
    }, [pathname])

    return null
  }

  function ThemeFrame({
    children,
  }) {
    const [theme, setTheme] =
      useState(() =>
        getInitialTheme()
      )

    useEffect(() => {
      document.documentElement.classList.toggle(
        'dark',
        theme === 'dark'
      )

      localStorage.setItem(
        'theme',
        theme
      )
    }, [theme])

    const themeLabel =
      useMemo(
        () =>
          theme === 'dark'
            ? 'Light'
            : 'Dark',
        [theme]
      )

    return (
      <div className="min-h-screen bg-brand-50 text-slate-900 dark:bg-[#070A14] dark:text-slate-100">
        {/* Theme Toggle */}
        <div className="fixed right-4 top-20 z-50">
          <button
            type="button"
            onClick={() =>
              setTheme((prev) =>
                prev === 'dark'
                  ? 'light'
                  : 'dark'
              )
            }
            className="rounded-xl border border-black/10 bg-white/70 px-3 py-2 text-xs font-semibold shadow-glass dark:border-white/10 dark:bg-black/30"
          >
            {themeLabel}
          </button>
        </div>

        {children}
      </div>
    )
  }

  function AppRoutes() {
    const location =
      useLocation()

    return (
      <div className="relative flex min-h-screen flex-col">
        <Navbar />

        <ScrollToTop />

        <AnimatePresence mode="wait">
          <motion.main
            key={
              location.pathname
            }
            initial={{
              opacity: 0,
              y: 10,
            }}
            animate={{
              opacity: 1,
              y: 0,
            }}
            exit={{
              opacity: 0,
              y: -10,
            }}
            transition={{
              duration: 0.25,
            }}
            className="mx-auto w-full max-w-7xl flex-1 px-4 py-8"
          >
            <Routes>
              {/* Public */}
              <Route
                path="/"
                element={
                  <HomePage />
                }
              />

              <Route
                path="/products"
                element={
                  <ProductListPage />
                }
              />

              <Route
                path="/products/:productId"
                element={
                  <ProductDetailsPage />
                }
              />

              <Route
                path="/login"
                element={
                  <LoginPage />
                }
              />

              <Route
                path="/register"
                element={
                  <RegisterPage />
                }
              />

              {/* Protected */}
              <Route
                path="/cart"
                element={
                  <ProtectedRoute>
                    <CartPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/wishlist"
                element={
                  <ProtectedRoute>
                    <WishlistPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/checkout"
                element={
                  <ProtectedRoute>
                    <CheckoutPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/profile/orders"
                element={
                  <ProtectedRoute>
                    <ProfileOrdersPage />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/orders/:orderId/track"
                element={
                  <ProtectedRoute>
                    <TrackOrderPage />
                  </ProtectedRoute>
                }
              />

              {/* Admin */}
              <Route
                path="/admin"
                element={
                  <AdminProtectedRoute>
                    <AdminDashboardPage />
                  </AdminProtectedRoute>
                }
              />

              {/* Fallback */}
              <Route
                path="*"
                element={
                  <Navigate
                    to="/"
                    replace
                  />
                }
              />
            </Routes>
          </motion.main>
        </AnimatePresence>

        <Footer />
      </div>
    )
  }

  function AppInner() {
    const { refresh } =
      useAuth()

    useEffect(() => {
      refresh()
    }, [])

    return <AppRoutes />
  }

  function App() {
    return (
      <AuthProvider>
        <ThemeFrame>
          <AppInner />
        </ThemeFrame>
      </AuthProvider>
    )
  }

  export default App