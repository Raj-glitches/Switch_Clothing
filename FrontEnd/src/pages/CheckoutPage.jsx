import {
  useEffect,
  useMemo,
  useState,
} from 'react'

import {
  loadStripe,
} from '@stripe/stripe-js'

import toast from 'react-hot-toast'

import {
  ShoppingBag,
  CreditCard,
  Truck,
  ShieldCheck,
} from 'lucide-react'

import {
  httpClient,
} from '../lib/httpClient'

import {
  getCart,
} from '../lib/cartWishlistApi'

const STRIPE_PUBLISHABLE_KEY =
  import.meta.env
    .VITE_STRIPE_PUBLISHABLE_KEY ||
  ''

export default function CheckoutPage() {
  const [
    paymentMethod,
    setPaymentMethod,
  ] = useState('cod')

  const [
    cartItems,
    setCartItems,
  ] = useState([])

  const [
    loading,
    setLoading,
  ] = useState(false)

  const [
    cartLoading,
    setCartLoading,
  ] = useState(true)

  const [
    error,
    setError,
  ] = useState(null)

  const [
    shippingAddress,
    setShippingAddress,
  ] = useState({
    fullName: '',
    phone: '',
    addressLine1: '',
    city: '',
    state: '',
    country: 'India',
    postalCode: '',
  })

  useEffect(() => {
    loadCart()
  }, [])

  async function loadCart() {
    try {
      setCartLoading(true)

      const res =
        await getCart()

      setCartItems(
        res?.items || []
      )
    } catch (err) {
      console.error(err)

      toast.error(
        'Failed to load cart'
      )
    } finally {
      setCartLoading(false)
    }
  }

  const subtotal =
    useMemo(() => {
      return cartItems.reduce(
        (acc, item) =>
          acc +
          Number(
            item?.product
              ?.price || 0
          ) *
            Number(
              item?.qty || 1
            ),
        0
      )
    }, [cartItems])

  const shippingCost =
    subtotal > 999
      ? 0
      : 99

  const tax =
    subtotal * 0.05

  const total =
    subtotal +
    shippingCost +
    tax

  const stripePromise =
    useMemo(() => {
      if (
        paymentMethod !==
        'stripe'
      )
        return null

      if (
        !STRIPE_PUBLISHABLE_KEY
      )
        return null

      return loadStripe(
        STRIPE_PUBLISHABLE_KEY
      )
    }, [paymentMethod])

  function validateForm() {
    const {
      fullName,
      phone,
      addressLine1,
      city,
      state,
      postalCode,
    } = shippingAddress

    // FULL NAME
    if (!fullName.trim()) {
      return 'Full name is required'
    }

    if (
      fullName.trim()
        .length < 3
    ) {
      return 'Full name must be at least 3 characters'
    }

    // PHONE
    if (!phone.trim()) {
      return 'Phone number is required'
    }

    const cleanPhone =
      phone.replace(
        /\D/g,
        ''
      )

    if (
      cleanPhone.length !==
      10
    ) {
      return 'Enter valid 10 digit phone number'
    }

    // ADDRESS
    if (
      !addressLine1.trim()
    ) {
      return 'Address is required'
    }

    if (
      addressLine1.trim()
        .length < 10
    ) {
      return 'Address must be at least 10 characters'
    }

    // CITY
    if (!city.trim()) {
      return 'City is required'
    }

    // STATE
    if (!state.trim()) {
      return 'State is required'
    }

    // POSTAL CODE
    if (
      !postalCode.trim()
    ) {
      return 'Postal code is required'
    }

    const cleanPostal =
      postalCode.replace(
        /\D/g,
        ''
      )

    if (
      cleanPostal.length !==
      6
    ) {
      return 'Enter valid 6 digit postal code'
    }

    return null
  }

  async function handleSubmit(
    e
  ) {
    e.preventDefault()

    const validationError =
      validateForm()

    if (
      validationError
    ) {
      toast.error(
        validationError
      )

      return
    }

    try {
      setLoading(true)
      setError(null)

      if (
        cartItems.length === 0
      ) {
        throw new Error(
          'Cart is empty'
        )
      }

      const normalizedItems =
        cartItems.map(
          (item) => ({
            productId:
              item.product?._id,

            qty: item.qty,

            price:
              item.product
                ?.price,

            title:
              item.product
                ?.title,

            image:
              item.product
                ?.images?.[0],
          })
        )

      const payload = {
        paymentMethod,

        items:
          normalizedItems,

        subtotal,

        shippingCost,

        tax,

        total,

        shippingAddress,
      }

      const res =
        await httpClient.post(
          '/api/orders/checkout',
          payload
        )

      if (
        paymentMethod ===
        'stripe'
      ) {
        const stripe =
          await stripePromise

        const {
          clientSecret,
        } = res

        const {
          error:
            stripeError,
        } =
          await stripe.confirmPayment(
            {
              clientSecret,

              confirmParams:
                {
                  return_url:
                    window.location.origin,
                },
            }
          )

        if (
          stripeError
        ) {
          throw new Error(
            stripeError.message
          )
        }

        toast.success(
          'Payment successful'
        )

        window.location.href =
          '/profile/orders'

        return
      }

      toast.success(
        'Order placed successfully'
      )

      window.location.href =
        '/profile/orders'
    } catch (err) {
      console.error(err)

      setError(
        err?.message ||
          'Checkout failed'
      )

      toast.error(
        err?.message ||
          'Checkout failed'
      )
    } finally {
      setLoading(false)
    }
  }

  if (cartLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        Loading checkout...
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <ShoppingBag
          size={34}
        />

        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Checkout
          </h1>

          <p className="text-sm text-slate-500 dark:text-slate-400">
            Complete your
            purchase securely
          </p>
        </div>
      </div>

      <div className="grid gap-8 lg:grid-cols-5">
        {/* LEFT */}
        <form
          onSubmit={
            handleSubmit
          }
          className="space-y-6 lg:col-span-3"
        >
          {/* PAYMENT */}
          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <CreditCard
                size={20}
              />
              Payment Method
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <button
                type="button"
                onClick={() =>
                  setPaymentMethod(
                    'stripe'
                  )
                }
                className={`rounded-2xl border p-4 text-left transition ${
                  paymentMethod ===
                  'stripe'
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-black/10 dark:border-white/10'
                }`}
              >
                <div className="font-semibold">
                  Stripe
                </div>

                <div className="mt-1 text-sm text-slate-500">
                  Debit /
                  Credit Card
                </div>
              </button>

              <button
                type="button"
                onClick={() =>
                  setPaymentMethod(
                    'cod'
                  )
                }
                className={`rounded-2xl border p-4 text-left transition ${
                  paymentMethod ===
                  'cod'
                    ? 'border-brand-500 bg-brand-50 dark:bg-brand-500/10'
                    : 'border-black/10 dark:border-white/10'
                }`}
              >
                <div className="font-semibold">
                  Cash On Delivery
                </div>

                <div className="mt-1 text-sm text-slate-500">
                  Pay after
                  delivery
                </div>
              </button>
            </div>
          </div>

          {/* ADDRESS */}
          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
            <h2 className="flex items-center gap-2 text-lg font-semibold">
              <Truck
                size={20}
              />
              Shipping Address
            </h2>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <Field
                label="Full Name"
                value={
                  shippingAddress.fullName
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      fullName:
                        v,
                    })
                  )
                }
              />

              <Field
                label="Phone"
                type="tel"
                maxLength={10}
                value={
                  shippingAddress.phone
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      phone:
                        v.replace(
                          /\D/g,
                          ''
                        ),
                    })
                  )
                }
              />

              <Field
                label="Address"
                value={
                  shippingAddress.addressLine1
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      addressLine1:
                        v,
                    })
                  )
                }
              />

              <Field
                label="City"
                value={
                  shippingAddress.city
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      city:
                        v,
                    })
                  )
                }
              />

              <Field
                label="State"
                value={
                  shippingAddress.state
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      state:
                        v,
                    })
                  )
                }
              />

              <Field
                label="Postal Code"
                type="text"
                maxLength={6}
                value={
                  shippingAddress.postalCode
                }
                onChange={(
                  v
                ) =>
                  setShippingAddress(
                    (
                      s
                    ) => ({
                      ...s,
                      postalCode:
                        v.replace(
                          /\D/g,
                          ''
                        ),
                    })
                  )
                }
              />
            </div>
          </div>

          {error ? (
            <div className="rounded-2xl bg-red-100 px-4 py-3 text-red-600 dark:bg-red-500/10 dark:text-red-400">
              {error}
            </div>
          ) : null}

          <button
            type="submit"
            disabled={
              loading ||
              cartItems.length ===
                0
            }
            className="w-full rounded-2xl bg-black px-6 py-4 text-sm font-semibold text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white dark:text-black"
          >
            {loading
              ? 'Processing...'
              : paymentMethod ===
                'stripe'
              ? 'Pay Now'
              : 'Place Order'}
          </button>
        </form>

        {/* RIGHT */}
        <div className="space-y-6 lg:col-span-2">
          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
            <h2 className="text-lg font-semibold">
              Order Summary
            </h2>

            <div className="mt-5 space-y-4">
              {cartItems.map(
                (
                  item
                ) => (
                  <div
                    key={
                      item.product
                        ?._id
                    }
                    className="flex items-center gap-3"
                  >
                    <img
                      src={
                        item
                          .product
                          ?.images?.[0]
                      }
                      alt={
                        item
                          .product
                          ?.title
                      }
                      className="h-16 w-16 rounded-xl object-cover"
                    />

                    <div className="flex-1">
                      <div className="line-clamp-1 text-sm font-semibold">
                        {
                          item
                            .product
                            ?.title
                        }
                      </div>

                      <div className="text-xs text-slate-500">
                        Qty:
                        {
                          item.qty
                        }
                      </div>
                    </div>

                    <div className="font-semibold">
                      ₹
                      {Number(
                        item
                          .product
                          ?.price ||
                          0
                      ) *
                        Number(
                          item.qty
                        )}
                    </div>
                  </div>
                )
              )}
            </div>

            <div className="mt-6 space-y-3 border-t border-black/10 pt-5 dark:border-white/10">
              <Row
                label="Subtotal"
                value={`₹${subtotal.toFixed(
                  2
                )}`}
              />

              <Row
                label="Shipping"
                value={`₹${shippingCost.toFixed(
                  2
                )}`}
              />

              <Row
                label="Tax"
                value={`₹${tax.toFixed(
                  2
                )}`}
              />

              <div className="border-t border-black/10 pt-4 text-lg font-bold dark:border-white/10">
                <Row
                  label="Total"
                  value={`₹${total.toFixed(
                    2
                  )}`}
                />
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-black/5 bg-white p-6 shadow-lg dark:border-white/10 dark:bg-[#0B0F19]">
            <div className="flex items-center gap-2 font-semibold">
              <ShieldCheck
                size={20}
              />
              Secure Checkout
            </div>

            <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
              All transactions
              are encrypted and
              secure.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

function Field({
  label,
  value,
  onChange,
  type = 'text',
  maxLength,
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-semibold text-slate-600 dark:text-slate-300">
        {label}
      </label>

      <input
        type={type}
        value={value}
        maxLength={maxLength}
        required
        onChange={(e) =>
          onChange(
            e.target.value
          )
        }
        className="w-full rounded-xl border border-black/10 bg-white px-4 py-3 text-sm outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200 dark:border-white/10 dark:bg-black/30 dark:text-white"
      />
    </div>
  )
}

function Row({
  label,
  value,
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-slate-500 dark:text-slate-400">
        {label}
      </span>

      <span className="font-semibold">
        {value}
      </span>
    </div>
  )
}