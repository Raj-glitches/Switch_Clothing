import {
  useEffect,
  useState,
} from 'react'

import {
  motion,
} from 'framer-motion'

import {
  Link,
} from 'react-router-dom'

import {
  httpClient,
} from '../lib/httpClient'

export default function HomePage() {
  const [
    products,
    setProducts,
  ] = useState([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  async function loadProducts() {
    try {
      const res =
        await httpClient.get(
          '/api/products'
        )

      setProducts(
        res?.items || []
      )
    } catch (error) {
      console.error(
        error
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadProducts()
  }, [])

  return (
    <div className="space-y-10">
      {/* HERO */}
      <section className="relative overflow-hidden rounded-3xl border border-black/5 bg-gradient-to-br from-white/70 to-brand-50/60 p-8 shadow-glass dark:border-white/10 dark:from-white/5 dark:to-brand-900/10">
        <div className="absolute -left-24 top-10 h-64 w-64 rounded-full bg-gradient-to-br from-brand-500/30 to-brand-700/10 blur-3xl" />

        <div className="absolute -right-24 -top-20 h-64 w-64 rounded-full bg-gradient-to-br from-sky-500/20 to-fuchsia-500/10 blur-3xl" />

        <div className="relative">
          <div className="inline-flex items-center gap-2 rounded-full border border-black/10 bg-white/60 px-4 py-2 text-xs font-semibold shadow-glass dark:border-white/10 dark:bg-black/20">
            <span className="h-2 w-2 rounded-full bg-brand-500" />

            Premium Fashion
          </div>

          <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
            Elevate your
            style with{' '}
            <span className="text-brand-600 dark:text-brand-300">
              SwitchWear
            </span>
          </h1>

          <p className="mt-4 max-w-xl text-sm text-slate-600 dark:text-slate-300">
            Explore premium
            streetwear,
            luxury essentials,
            and modern fashion
            trends.
          </p>

          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              to="/products"
              className="rounded-2xl bg-brand-600 px-5 py-3 text-center text-sm font-semibold text-white shadow-glass"
            >
              Shop Now
            </Link>

            <Link
              to="/products"
              className="rounded-2xl border border-black/10 bg-white/70 px-5 py-3 text-center text-sm font-semibold dark:border-white/10 dark:bg-black/30"
            >
              View Collections
            </Link>
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <section>
        <div className="flex items-end justify-between">
          <div>
            <h2 className="text-2xl font-bold">
              Featured Products
            </h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Trending fashion
              picks for you.
            </p>
          </div>

          <Link
            to="/products"
            className="text-sm font-semibold text-brand-600"
          >
            View All
          </Link>
        </div>

        {/* LOADING */}
        {loading ? (
          <div className="py-20 text-center text-sm text-slate-500">
            Loading
            products...
          </div>
        ) : null}

        {/* EMPTY */}
        {!loading &&
        products.length ===
          0 ? (
          <div className="py-20 text-center text-sm text-slate-500">
            No products found
          </div>
        ) : null}

        {/* GRID */}
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {products
            .slice(0, 6)
            .map((product) => (
              <motion.article
                key={
                  product._id
                }
                whileHover={{
                  y: -5,
                }}
                className="glass overflow-hidden rounded-3xl p-4"
              >
                {/* IMAGE */}
                <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/5">
                  {product
                    ?.images?.[0] ? (
                    <img
                      src={
                        product
                          .images[0]
                      }
                      alt={
                        product.title
                      }
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-sm text-slate-400">
                      No Image
                    </div>
                  )}
                </div>

                {/* CONTENT */}
                <div className="mt-4">
                  <div className="text-xs font-semibold text-brand-600">
                    {product.category ||
                      'Fashion'}
                  </div>

                  <h3 className="mt-1 text-lg font-semibold">
                    {
                      product.title
                    }
                  </h3>

                  <div className="mt-2 text-sm text-slate-500 dark:text-slate-400">
                    {
                      product.brand
                    }
                  </div>

                  <div className="mt-3 text-xl font-bold">
                    ₹
                    {
                      product.price
                    }
                  </div>

                  <Link
                    to={`/products/${product._id}`}
                    className="mt-4 block rounded-2xl bg-brand-600 px-4 py-3 text-center text-sm font-semibold text-white"
                  >
                    View Product
                  </Link>
                </div>
              </motion.article>
            ))}
        </div>
      </section>
    </div>
  )
}