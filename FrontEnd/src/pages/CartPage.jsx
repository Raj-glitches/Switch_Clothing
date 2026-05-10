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
  getCart,
  updateCartItem,
  removeFromCart,
} from '../lib/cartWishlistApi'

export default function CartPage() {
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

  async function loadCart() {
    try {
      setLoading(true)

      const res =
        await getCart()

      setItems(
        res?.items || []
      )
    } catch (err) {
      console.error(err)

      setError(
        err?.message ||
          'Failed to load cart'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCart()
  }, [])

  async function handleQtyChange(
    productId,
    qty
  ) {
    try {
      if (qty <= 0) {
        await handleRemove(
          productId
        )
        return
      }

      await updateCartItem({
        productId,
        qty,
      })

      setItems((prev) =>
        prev.map((item) =>
          String(
            item.productId
          ) ===
          String(productId)
            ? {
                ...item,
                qty,
              }
            : item
        )
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to update cart'
      )
    }
  }

  async function handleRemove(
    productId
  ) {
    try {
      await removeFromCart(
        productId
      )

      setItems((prev) =>
        prev.filter(
          (item) =>
            String(
              item.productId
            ) !==
            String(productId)
        )
      )

      toast.success(
        'Removed from cart'
      )
    } catch (err) {
      console.error(err)

      toast.error(
        err?.message ||
          'Failed to remove item'
      )
    }
  }

  const subtotal =
    items.reduce(
      (sum, item) =>
        sum +
        Number(
          item.product?.price ||
            0
        ) *
          Number(item.qty || 0),
      0
    )

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="text-lg font-medium">
          Loading cart...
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

  if (items.length === 0) {
    return (
      <div className="space-y-6">
        <h1 className="text-3xl font-bold">
          Cart
        </h1>

        <div className="rounded-3xl border border-black/5 bg-white/60 p-10 text-center shadow-glass dark:border-white/10 dark:bg-black/30">
          <h2 className="text-xl font-semibold">
            Your cart is empty
          </h2>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Add some products
            to continue shopping.
          </p>

          <Link
            to="/products"
            className="mt-6 inline-block rounded-2xl bg-black px-6 py-3 text-sm font-semibold text-white dark:bg-white dark:text-black"
          >
            Browse Products
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">
          Shopping Cart
        </h1>

        <div className="text-sm text-slate-500 dark:text-slate-400">
          {items.length} Items
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_350px]">
        {/* CART ITEMS */}
        <div className="space-y-4">
          {items.map((item) => {
            const product =
              item.product

            const image =
              product
                ?.images?.[0] ||
              'https://via.placeholder.com/200x250?text=No+Image'

            return (
              <div
                key={
                  item.productId
                }
                className="flex gap-4 rounded-3xl border border-black/5 bg-white p-4 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]"
              >
                {/* IMAGE */}
                <div className="h-32 w-28 overflow-hidden rounded-2xl bg-slate-100 dark:bg-white/5">
                  <img
                    src={image}
                    alt={
                      product?.title
                    }
                    className="h-full w-full object-cover"
                  />
                </div>

                {/* DETAILS */}
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <div className="text-sm text-slate-500 dark:text-slate-400">
                      {product?.brand ||
                        'SwitchWear'}
                    </div>

                    <h2 className="mt-1 text-lg font-semibold">
                      {
                        product?.title
                      }
                    </h2>

                    <div className="mt-2 text-lg font-bold">
                      ₹
                      {
                        product?.price
                      }
                    </div>
                  </div>

                  {/* ACTIONS */}
                  <div className="mt-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <button
                        onClick={() =>
                          handleQtyChange(
                            item.productId,
                            item.qty -
                              1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10"
                      >
                        -
                      </button>

                      <div className="min-w-[20px] text-center font-semibold">
                        {
                          item.qty
                        }
                      </div>

                      <button
                        onClick={() =>
                          handleQtyChange(
                            item.productId,
                            item.qty +
                              1
                          )
                        }
                        className="flex h-9 w-9 items-center justify-center rounded-xl border border-black/10 dark:border-white/10"
                      >
                        +
                      </button>
                    </div>

                    <button
                      onClick={() =>
                        handleRemove(
                          item.productId
                        )
                      }
                      className="text-sm font-semibold text-red-500"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {/* SUMMARY */}
        <div className="h-fit rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
          <h2 className="text-xl font-bold">
            Order Summary
          </h2>

          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <span>
                Subtotal
              </span>

              <span className="font-semibold">
                ₹{subtotal}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span>
                Shipping
              </span>

              <span className="font-semibold">
                Free
              </span>
            </div>

            <div className="border-t border-black/10 pt-4 dark:border-white/10">
              <div className="flex items-center justify-between text-lg font-bold">
                <span>
                  Total
                </span>

                <span>
                  ₹{subtotal}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={() =>
              navigate(
                '/checkout'
              )
            }
            className="mt-6 w-full rounded-2xl bg-black px-5 py-4 text-sm font-semibold text-white transition hover:opacity-90 dark:bg-white dark:text-black"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  )
}