import {
  useEffect,
  useState,
} from 'react'

import {
  useParams,
  useNavigate,
} from 'react-router-dom'

import toast from 'react-hot-toast'

import {
  Heart,
  ShoppingBag,
  Truck,
  ShieldCheck,
  RotateCcw,
  Star,
  Minus,
  Plus,
  Share2,
} from 'lucide-react'

import {
  httpClient,
} from '../lib/httpClient'

import {
  addToCart,
  toggleWishlist,
} from '../lib/cartWishlistApi'

import {
  getToken,
} from '../lib/tokenStorage'

export default function ProductDetailsPage() {
  const { productId } =
    useParams()

  const navigate =
    useNavigate()

  const [
    product,
    setProduct,
  ] = useState(null)

  const [
    loading,
    setLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState(null)

  const [
    adding,
    setAdding,
  ] = useState(false)

  const [
    quantity,
    setQuantity,
  ] = useState(1)

  const [
    activeImage,
    setActiveImage,
  ] = useState(0)

  const [
    wishLoading,
    setWishLoading,
  ] = useState(false)

  useEffect(() => {
    let mounted = true

    async function load() {
      try {
        setLoading(true)

        const res =
          await httpClient.get(
            `/api/products/${productId}`
          )

        if (mounted) {
          setProduct(
            res?.product ||
              null
          )
        }
      } catch (e) {
        console.error(e)

        if (mounted) {
          setError(
            e.message ||
              'Failed to load product'
          )
        }
      } finally {
        if (mounted) {
          setLoading(false)
        }
      }
    }

    load()

    return () => {
      mounted = false
    }
  }, [productId])

  async function handleAddToCart() {
    try {
      const token =
        getToken()

      if (!token) {
        toast.error(
          'Please login first'
        )

        navigate('/login')

        return
      }

      setAdding(true)

      await addToCart({
        productId:
          product._id,
        qty: quantity,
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
      setAdding(false)
    }
  }

  async function handleWishlist() {
    try {
      const token =
        getToken()

      if (!token) {
        toast.error(
          'Please login first'
        )

        navigate('/login')

        return
      }

      setWishLoading(true)

      await toggleWishlist(
        product._id
      )

      toast.success(
        'Wishlist updated'
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to update wishlist'
      )
    } finally {
      setWishLoading(false)
    }
  }

  async function handleShare() {
    try {
      await navigator.clipboard.writeText(
        window.location.href
      )

      toast.success(
        'Product link copied'
      )
    } catch {
      toast.error(
        'Failed to copy link'
      )
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        Loading product...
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

  if (!product) {
    return (
      <div className="py-20 text-center">
        Product not found
      </div>
    )
  }

  const images =
    product?.images?.length
      ? product.images
      : [
          'https://placehold.co/700x900?text=No+Image',
        ]

  const discount =
    product.compareAtPrice
      ? Math.round(
          ((product.compareAtPrice -
            product.price) /
            product.compareAtPrice) *
            100
        )
      : 0

  return (
    <div className="space-y-14">
      <div className="grid gap-12 lg:grid-cols-2">
        {/* IMAGES */}
        <div>
          <div className="overflow-hidden rounded-3xl bg-slate-100 dark:bg-white/5">
            <img
              src={
                images[
                  activeImage
                ]
              }
              alt={
                product.title
              }
              className="h-full w-full object-cover"
            />
          </div>

          {/* THUMBNAILS */}
          <div className="mt-4 flex gap-3 overflow-auto">
            {images.map(
              (
                img,
                index
              ) => (
                <button
                  key={index}
                  onClick={() =>
                    setActiveImage(
                      index
                    )
                  }
                  className={`overflow-hidden rounded-2xl border-2 ${
                    activeImage ===
                    index
                      ? 'border-black dark:border-white'
                      : 'border-transparent'
                  }`}
                >
                  <img
                    src={img}
                    alt=""
                    className="h-24 w-20 object-cover"
                  />
                </button>
              )
            )}
          </div>
        </div>

        {/* DETAILS */}
        <div>
          {/* CATEGORY */}
          <div className="text-sm font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
            {
              product.category
            }
          </div>

          {/* TITLE */}
          <h1 className="mt-2 text-4xl font-bold tracking-tight">
            {product.title}
          </h1>

          {/* BRAND */}
          <div className="mt-3 text-lg text-slate-500 dark:text-slate-400">
            {product.brand}
          </div>

          {/* RATING */}
          <div className="mt-5 flex items-center gap-2">
            <div className="flex items-center gap-1 text-yellow-500">
              <Star
                size={18}
                fill="currentColor"
              />
              <Star
                size={18}
                fill="currentColor"
              />
              <Star
                size={18}
                fill="currentColor"
              />
              <Star
                size={18}
                fill="currentColor"
              />
              <Star
                size={18}
              />
            </div>

            <span className="text-sm text-slate-500">
              4.0 (120 Reviews)
            </span>
          </div>

          {/* PRICE */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <span className="text-4xl font-bold">
              ₹{product.price}
            </span>

            {product.compareAtPrice ? (
              <>
                <span className="text-2xl text-slate-400 line-through">
                  ₹
                  {
                    product.compareAtPrice
                  }
                </span>

                <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                  {discount}%
                  OFF
                </span>
              </>
            ) : null}
          </div>

          {/* STOCK */}
          <div className="mt-5">
            {product.stock >
            0 ? (
              <span className="rounded-full bg-green-100 px-3 py-1 text-sm font-semibold text-green-700 dark:bg-green-500/10 dark:text-green-400">
                In Stock
              </span>
            ) : (
              <span className="rounded-full bg-red-100 px-3 py-1 text-sm font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-400">
                Out Of Stock
              </span>
            )}
          </div>

          {/* DESCRIPTION */}
          <p className="mt-8 text-base leading-7 text-slate-600 dark:text-slate-300">
            {
              product.description
            }
          </p>

          {/* QUANTITY */}
          <div className="mt-8">
            <div className="mb-3 text-sm font-semibold">
              Quantity
            </div>

            <div className="flex w-fit items-center rounded-2xl border border-black/10 dark:border-white/10">
              <button
                onClick={() =>
                  setQuantity(
                    (q) =>
                      Math.max(
                        1,
                        q - 1
                      )
                  )
                }
                className="p-3"
              >
                <Minus
                  size={18}
                />
              </button>

              <div className="min-w-[50px] text-center font-semibold">
                {quantity}
              </div>

              <button
                onClick={() =>
                  setQuantity(
                    (q) =>
                      q + 1
                  )
                }
                className="p-3"
              >
                <Plus
                  size={18}
                />
              </button>
            </div>
          </div>

          {/* ACTIONS */}
          <div className="mt-10 flex flex-col gap-4 sm:flex-row">
            <button
              disabled={
                adding ||
                product.stock <=
                  0
              }
              onClick={
                handleAddToCart
              }
              className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-black px-6 py-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-50 dark:bg-white dark:text-black"
            >
              <ShoppingBag
                size={18}
              />

              {adding
                ? 'Adding...'
                : 'Add To Cart'}
            </button>

            <button
              onClick={
                handleWishlist
              }
              disabled={
                wishLoading
              }
              className="flex items-center justify-center gap-2 rounded-2xl border border-black/10 px-6 py-4 text-sm font-semibold dark:border-white/10"
            >
              <Heart
                size={18}
              />
              Wishlist
            </button>

            <button
              onClick={
                handleShare
              }
              className="flex items-center justify-center gap-2 rounded-2xl border border-black/10 px-6 py-4 text-sm font-semibold dark:border-white/10"
            >
              <Share2
                size={18}
              />
            </button>
          </div>

          {/* FEATURES */}
          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
              <Truck
                size={22}
              />

              <div className="mt-3 text-sm font-semibold">
                Free Delivery
              </div>

              <div className="mt-1 text-xs text-slate-500">
                On orders above
                ₹999
              </div>
            </div>

            <div className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
              <RotateCcw
                size={22}
              />

              <div className="mt-3 text-sm font-semibold">
                7 Day Returns
              </div>

              <div className="mt-1 text-xs text-slate-500">
                Easy replacement
              </div>
            </div>

            <div className="rounded-2xl border border-black/5 p-4 dark:border-white/10">
              <ShieldCheck
                size={22}
              />

              <div className="mt-3 text-sm font-semibold">
                Secure Payment
              </div>

              <div className="mt-1 text-xs text-slate-500">
                100% protected
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* EXTRA INFO */}
      <div className="grid gap-6 md:grid-cols-3">
        <div className="rounded-3xl border border-black/5 p-6 dark:border-white/10">
          <h3 className="text-lg font-bold">
            Product Details
          </h3>

          <div className="mt-4 space-y-2 text-sm text-slate-600 dark:text-slate-300">
            <div>
              Brand:{' '}
              {
                product.brand
              }
            </div>

            <div>
              Category:{' '}
              {
                product.category
              }
            </div>

            <div>
              Stock:{' '}
              {
                product.stock
              }
            </div>
          </div>
        </div>

        <div className="rounded-3xl border border-black/5 p-6 dark:border-white/10">
          <h3 className="text-lg font-bold">
            Shipping
          </h3>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Orders are usually
            delivered within 3-7
            business days across
            India.
          </p>
        </div>

        <div className="rounded-3xl border border-black/5 p-6 dark:border-white/10">
          <h3 className="text-lg font-bold">
            Return Policy
          </h3>

          <p className="mt-4 text-sm text-slate-600 dark:text-slate-300">
            Easy returns and
            exchanges within 7
            days of delivery.
          </p>
        </div>
      </div>
    </div>
  )
}