import { useEffect, useState } from 'react'

import {
  Link,
} from 'react-router-dom'

import { httpClient } from '../lib/httpClient'

export default function ProductListPage() {
  const [
    products,
    setProducts,
  ] = useState([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState(null)

  useEffect(() => {
    let mounted = true

    async function loadProducts() {
      try {
        setLoading(true)

        const res =
          await httpClient.get(
            '/api/products'
          )

        if (mounted) {
          setProducts(
            res?.items || []
          )
        }
      } catch (err) {
        console.error(err)

        if (mounted) {
          setError(
            err.message ||
              'Failed to load products'
          )
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    loadProducts()

    return () => {
      mounted = false
    }
  }, [])

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-lg font-medium text-slate-600 dark:text-slate-300">
          Loading products...
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="rounded-2xl bg-red-100 px-6 py-4 text-red-600 dark:bg-red-500/10 dark:text-red-400">
          {error}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* HEADING */}
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold tracking-tight">
          Products
        </h1>

        <div className="text-sm text-slate-500 dark:text-slate-400">
          {
            products.length
          }{' '}
          Products
        </div>
      </div>

      {/* EMPTY */}
      {products.length ===
      0 ? (
        <div className="flex items-center justify-center py-20">
          <div className="text-center">
            <h2 className="text-xl font-semibold">
              No Products
              Found
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Add products to
              MongoDB to display
              them here.
            </p>
          </div>
        </div>
      ) : (
        /* GRID */
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map(
            (product) => (
              <div
                key={
                  product._id
                }
                className="group overflow-hidden rounded-3xl border border-black/5 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-[#0B0F19]"
              >
                <Link
                  to={`/products/${product._id}`}
                >
                  {/* IMAGE */}
                  <div className="relative aspect-[4/5] overflow-hidden bg-slate-100 dark:bg-white/5">
                    <img
                      src={
                        product
                          .images?.[0] ||
                        'https://via.placeholder.com/400x500?text=No+Image'
                      }
                      alt={
                        product.title
                      }
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />

                    {product.isTrending && (
                      <span className="absolute left-3 top-3 rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">
                        Trending
                      </span>
                    )}
                  </div>

                  {/* DETAILS */}
                  <div className="space-y-2 p-4">
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {product.brand ||
                        'SwitchWear'}
                    </div>

                    <h2 className="line-clamp-1 text-lg font-semibold">
                      {
                        product.title
                      }
                    </h2>

                    <p className="line-clamp-2 text-sm text-slate-600 dark:text-slate-300">
                      {
                        product.description
                      }
                    </p>

                    {/* PRICE */}
                    <div className="flex items-center gap-2 pt-2">
                      <span className="text-lg font-bold">
                        ₹
                        {
                          product.price
                        }
                      </span>

                      {product.compareAtPrice && (
                        <span className="text-sm text-slate-400 line-through">
                          ₹
                          {
                            product.compareAtPrice
                          }
                        </span>
                      )}
                    </div>

                    {/* STOCK */}
                    <div className="pt-1 text-xs text-slate-500 dark:text-slate-400">
                      Stock:{' '}
                      {
                        product.stock
                      }
                    </div>

                    {/* BUTTON */}
                    <button
                      onClick={async (
                        e
                      ) => {
                        e.preventDefault()
                        e.stopPropagation()

                        try {
                          const res =
                            await httpClient.post(
                              '/api/cart',
                              {
                                productId:
                                  product._id,
                                qty: 1,
                              }
                            )

                          console.log(
                            res
                          )

                          alert(
                            'Added to cart'
                          )
                        } catch (err) {
                          console.error(
                            err
                          )

                          alert(
                            err?.message ||
                              'Failed to add to cart'
                          )
                        }
                      }}
                      className="mt-4 w-full rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 dark:bg-white dark:text-black dark:hover:bg-slate-200"
                    >
                      Add to Cart
                    </button>
                  </div>
                </Link>
              </div>
            )
          )}
        </div>
      )}
    </div>
  )
}