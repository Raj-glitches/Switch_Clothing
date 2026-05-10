import {
  useEffect,
  useState,
} from 'react'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import toast from 'react-hot-toast'

import {
  Heart,
  ShoppingBag,
  Trash2,
} from 'lucide-react'

import {
  getWishlist,
  removeFromWishlist,
  addToCart,
} from '../lib/cartWishlistApi'

import {
  getToken,
} from '../lib/tokenStorage'

export default function WishlistPage() {
  const navigate =
    useNavigate()

  const [
    items,
    setItems,
  ] = useState([])

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState(null)

  const [
    actionLoading,
    setActionLoading,
  ] = useState(null)

  useEffect(() => {
    async function loadWishlist() {
      try {
        const token =
          getToken()

        if (!token) {
          navigate('/login')
          return
        }

        setLoading(true)

        const res =
          await getWishlist()

        setItems(
          res?.items || []
        )
      } catch (err) {
        console.error(err)

        setError(
          err?.message ||
            'Failed to load wishlist'
        )
      } finally {
        setLoading(false)
      }
    }

    loadWishlist()
  }, [navigate])

  async function handleRemove(
    productId
  ) {
    try {
      setActionLoading(
        productId
      )

      await removeFromWishlist(
        productId
      )

      setItems((prev) =>
        prev.filter(
          (item) =>
            String(
              item?._id ||
                item?.product?._id
            ) !==
            String(productId)
        )
      )

      toast.success(
        'Removed from wishlist'
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to remove item'
      )
    } finally {
      setActionLoading(
        null
      )
    }
  }

  async function handleAddToCart(
    productId
  ) {
    try {
      setActionLoading(
        productId
      )

      await addToCart({
        productId,
        qty: 1,
      })

      toast.success(
        'Added to cart'
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to add to cart'
      )
    } finally {
      setActionLoading(
        null
      )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-lg font-medium">
          Loading wishlist...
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
      {/* HEADER */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="flex items-center gap-2 text-3xl font-bold tracking-tight">
            <Heart
              size={30}
            />
            Wishlist
          </h1>

          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Your saved fashion picks
          </p>
        </div>

        <div className="rounded-2xl bg-slate-100 px-4 py-2 text-sm font-semibold dark:bg-white/10">
          {items.length} Items
        </div>
      </div>

      {/* EMPTY */}
      {items.length ===
      0 ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-black/10 py-24 text-center dark:border-white/10">
          <Heart
            size={60}
            className="mb-4 text-slate-300"
          />

          <h2 className="text-2xl font-bold">
            Wishlist is empty
          </h2>

          <p className="mt-2 max-w-md text-slate-500 dark:text-slate-400">
            Save your
            favorite products
            and shop them
            later.
          </p>

          <Link
            to="/products"
            className="mt-6 rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-black"
          >
            Explore Products
          </Link>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map(
            (item) => {
              const product =
                item?.product ||
                item

              const image =
                product
                  ?.images?.[0] ||
                'https://placehold.co/600x700?text=SwitchWear'

              return (
                <div
                  key={
                    product._id
                  }
                  className="group overflow-hidden rounded-3xl border border-black/5 bg-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl dark:border-white/10 dark:bg-[#0B0F19]"
                >
                  {/* IMAGE */}
                  <Link
                    to={`/products/${product._id}`}
                  >
                    <div className="relative aspect-[4/5] overflow-hidden bg-slate-100 dark:bg-white/5">
                      <img
                        src={
                          image
                        }
                        alt={
                          product.title
                        }
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    </div>
                  </Link>

                  {/* CONTENT */}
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

                    <div className="flex items-center gap-2 pt-1">
                      <span className="text-lg font-bold">
                        ₹
                        {
                          product.price
                        }
                      </span>

                      {product.compareAtPrice ? (
                        <span className="text-sm text-slate-400 line-through">
                          ₹
                          {
                            product.compareAtPrice
                          }
                        </span>
                      ) : null}
                    </div>

                    {/* BUTTONS */}
                    <div className="mt-4 flex gap-2">
                      <button
                        onClick={() =>
                          handleAddToCart(
                            product._id
                          )
                        }
                        disabled={
                          actionLoading ===
                          product._id
                        }
                        className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-black px-4 py-3 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-black"
                      >
                        <ShoppingBag
                          size={
                            16
                          }
                        />

                        Add
                      </button>

                      <button
                        onClick={() =>
                          handleRemove(
                            product._id
                          )
                        }
                        disabled={
                          actionLoading ===
                          product._id
                        }
                        className="flex items-center justify-center rounded-2xl border border-red-200 px-4 py-3 text-red-500 transition hover:bg-red-50 disabled:opacity-50 dark:border-red-500/20 dark:hover:bg-red-500/10"
                      >
                        <Trash2
                          size={
                            18
                          }
                        />
                      </button>
                    </div>
                  </div>
                </div>
              )
            }
          )}
        </div>
      )}
    </div>
  )
}