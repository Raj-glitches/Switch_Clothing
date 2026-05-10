import { useState } from 'react'

import { motion } from 'framer-motion'

import {
  Link,
  useNavigate,
} from 'react-router-dom'

import toast from 'react-hot-toast'

import {
  addToCart,
} from '../lib/cartWishlistApi'

import {
  getToken,
} from '../lib/tokenStorage'

export default function ProductCard({
  product,
}) {
  const navigate =
    useNavigate()

  const [
    loading,
    setLoading,
  ] = useState(false)

  const image =
    product?.images?.[0] ||
    'https://placehold.co/600x700?text=SwitchWear'

  async function handleAddToCart() {
    try {
      console.log(
        'PRODUCT:',
        product
      )

      const token =
        getToken()

      if (!token) {
        toast.error(
          'Please login first'
        )

        navigate('/login')

        return
      }

      if (!product?._id) {
        toast.error(
          'Invalid product'
        )

        return
      }

      setLoading(true)

      const res =
        await addToCart({
          productId:
            product._id,
          qty: 1,
        })

      console.log(
        'ADD TO CART RESPONSE:',
        res
      )

      toast.success(
        'Added to cart'
      )
    } catch (error) {
      console.error(
        'ADD TO CART ERROR:',
        error
      )

      toast.error(
        error?.message ||
          'Failed to add to cart'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <motion.div
      whileHover={{
        y: -5,
      }}
      className="glass group relative overflow-hidden rounded-3xl p-4 transition"
    >
      {/* IMAGE */}
      <Link
        to={`/products/${product?._id}`}
      >
        <div className="aspect-[4/5] overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/5">
          <img
            src={image}
            alt={
              product?.title
            }
            className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
          />
        </div>
      </Link>

      {/* CONTENT */}
      <div className="mt-4">
        <div className="text-xs font-semibold uppercase tracking-wide text-brand-600 dark:text-brand-300">
          {product?.category ||
            'Fashion'}
        </div>

        <h3 className="mt-1 line-clamp-1 text-lg font-semibold tracking-tight">
          {product?.title ||
            product?.name}
        </h3>

        <div className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          {product?.brand ||
            'SwitchWear'}
        </div>

        <div className="mt-3 flex items-center gap-2">
          <span className="text-xl font-bold">
            ₹
            {Number(
              product?.price || 0
            ).toLocaleString()}
          </span>

          {product?.compareAtPrice ? (
            <span className="text-sm text-slate-400 line-through">
              ₹
              {Number(
                product.compareAtPrice
              ).toLocaleString()}
            </span>
          ) : null}
        </div>

        <div className="mt-2 text-xs">
          {product?.stock >
          0 ? (
            <span className="text-green-600">
              In Stock
            </span>
          ) : (
            <span className="text-red-500">
              Out of Stock
            </span>
          )}
        </div>

        <div className="mt-4 flex gap-2">
          <Link
            to={`/products/${product?._id}`}
            className="flex-1 rounded-2xl border border-black/10 bg-white/70 px-4 py-2 text-center text-sm font-semibold text-slate-900 shadow-glass transition hover:bg-white dark:border-white/10 dark:bg-black/30 dark:text-slate-100"
          >
            View
          </Link>

          <button
            type="button"
            disabled={
              loading ||
              product?.stock <=
                0
            }
            onClick={
              handleAddToCart
            }
            className="flex-1 rounded-2xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white shadow-glass transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading
              ? 'Adding...'
              : 'Add To Cart'}
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-gradient-to-br from-brand-500/20 to-transparent blur-2xl opacity-0 transition group-hover:opacity-100" />
    </motion.div>
  )
}