import { Router } from 'express'
import mongoose from 'mongoose'

import { requireAuth } from '../middleware/auth.js'
import { Order } from '../models/Order.js'
import { User } from '../models/User.js'
import { getStripe } from '../utils/stripe.js'

import {
  makeTrackingEvent,
  orderStatusToTracking,
} from '../utils/tracking.js'

const router = Router()

async function ensureOrderTrackingSeed(order) {
  if (!order.tracking || order.tracking.length === 0) {
    const seed = [
      makeTrackingEvent(
        'pending',
        'Order created'
      ),
    ]

    if (
      order.payment?.method ===
      'cod'
    ) {
      seed.push(
        makeTrackingEvent(
          'confirmed',
          'Payment received (COD)'
        )
      )
    }

    order.tracking = seed
  }

  const inferred =
    orderStatusToTracking(
      order.orderStatus
    )

  if (
    inferred &&
    !(order.tracking || []).some(
      (e) => e.status === inferred
    )
  ) {
    order.tracking.push(
      makeTrackingEvent(
        inferred,
        `Status updated: ${order.orderStatus}`
      )
    )
  }

  return order.save()
}

/* =========================================
   CHECKOUT
========================================= */

router.post(
  '/checkout',
  requireAuth,
  async (req, res, next) => {
    try {
      const {
        paymentMethod,
        subtotal,
        discount,
        shippingCost,
        tax,
        total,
        shippingAddress,
        items,
        currency,
      } = req.body || {}

      if (
        !Array.isArray(items) ||
        items.length === 0
      ) {
        return res.status(400).json({
          success: false,
          message:
            'items are required',
        })
      }

      // FIX ORDER ITEM STRUCTURE
      const normalizedItems =
        items.map((item) => ({
          product:
            item.product ||
            item.productId,

          quantity:
            Number(
              item.quantity ||
                item.qty ||
                1
            ),

          price: Number(
            item.price || 0
          ),

          title:
            item.title || '',

          image:
            item.image || '',
        }))

      const safeTotals = {
        subtotal: Number(
          subtotal || 0
        ),

        discount: Number(
          discount || 0
        ),

        shippingCost: Number(
          shippingCost || 0
        ),

        tax: Number(tax || 0),

        total: Number(total || 0),
      }

      const method =
        paymentMethod === 'stripe'
          ? 'stripe'
          : 'cod'

      /* =====================================
         STRIPE
      ===================================== */

      if (method === 'stripe') {
        const stripeSecretKey =
          process.env
            .STRIPE_SECRET_KEY

        if (!stripeSecretKey) {
          return res
            .status(500)
            .json({
              success: false,
              message:
                'Missing STRIPE_SECRET_KEY in environment',
            })
        }

        const stripe =
          getStripe()

        const amount = Math.round(
          safeTotals.total * 100
        )

        if (amount <= 0) {
          return res
            .status(400)
            .json({
              success: false,
              message:
                'Invalid total amount',
            })
        }

        const createdOrder =
          await Order.create({
            user:
              req.user.userId ||
              req.user.id ||
              req.user.sub,

            items:
              normalizedItems,

            ...safeTotals,

            shippingAddress:
              shippingAddress ||
              {},

            payment: {
              method: 'stripe',
              status: 'pending',
            },

            orderStatus:
              'pending_payment',

            tracking: [
              makeTrackingEvent(
                'pending',
                'Payment pending'
              ),
            ],
          })

        const intent =
          await stripe.paymentIntents.create(
            {
              amount,

              currency:
                currency || 'usd',

              metadata: {
                orderId:
                  createdOrder._id.toString(),

                userId:
                  req.user.userId ||
                  '',
              },

              automatic_payment_methods:
                {
                  enabled: true,
                },
            }
          )

        createdOrder.payment.stripePaymentIntentId =
          intent.id

        await createdOrder.save()

        return res.json({
          success: true,

          order: createdOrder,

          clientSecret:
            intent.client_secret,

          stripePaymentIntentId:
            intent.id,
        })
      }

      /* =====================================
         COD
      ===================================== */

      const order =
        await Order.create({
          user:
            req.user.userId ||
            req.user.id ||
            req.user.sub,

          items:
            normalizedItems,

          ...safeTotals,

          shippingAddress:
            shippingAddress || {},

          payment: {
            method: 'cod',
            status: 'paid',
          },

          orderStatus:
            'processing',

          tracking: [
            makeTrackingEvent(
              'pending',
              'Order created'
            ),

            makeTrackingEvent(
              'confirmed',
              'Payment received (COD)'
            ),
          ],
        })

      // CLEAR CART AFTER SUCCESSFUL COD ORDER
      await User.findByIdAndUpdate(
        req.user.userId ||
          req.user.id ||
          req.user.sub,
        {
          $set: {
            cart: [],
          },
        }
      )

      return res.status(201).json({
        success: true,
        order,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   GET ALL USER ORDERS
========================================= */

router.get(
  '/',
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      const orders =
        await Order.find({
          user: userId,

          isDeleted: {
            $ne: true,
          },
        })
          .sort({
            createdAt: -1,
          })
          .lean()

      return res.json({
        success: true,
        orders,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   GET MY ORDERS
========================================= */

router.get(
  '/me',
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      const orders =
        await Order.find({
          user: userId,

          isDeleted: {
            $ne: true,
          },
        })
          .sort({
            createdAt: -1,
          })
          .lean()

      return res.json({
        success: true,
        orders,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   GET SINGLE ORDER
========================================= */

router.get(
  '/:orderId',
  requireAuth,
  async (req, res, next) => {
    try {
      const { orderId } =
        req.params

      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      if (
        !mongoose.isValidObjectId(
          orderId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid orderId',
        })
      }

      const order =
        await Order.findOne({
          _id: orderId,

          user: userId,

          isDeleted: {
            $ne: true,
          },
        }).lean()

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            'Order not found',
        })
      }

      return res.json({
        success: true,
        order,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   TRACK ORDER
========================================= */

router.get(
  '/:orderId/track',
  requireAuth,
  async (req, res, next) => {
    try {
      const { orderId } =
        req.params

      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      if (
        !mongoose.isValidObjectId(
          orderId
        )
      ) {
        return res.status(400).json({
          success: false,
          message:
            'Invalid orderId',
        })
      }

      const order =
        await Order.findOne({
          _id: orderId,

          user: userId,

          isDeleted: {
            $ne: true,
          },
        })

      if (!order) {
        return res.status(404).json({
          success: false,
          message:
            'Order not found',
        })
      }

      await ensureOrderTrackingSeed(
        order
      )

      const timeline = (
        order.tracking || []
      )
        .slice()
        .sort(
          (a, b) =>
            new Date(
              a.at
            ).getTime() -
            new Date(
              b.at
            ).getTime()
        )

      return res.json({
        success: true,

        order: {
          id: order._id,

          orderStatus:
            order.orderStatus,

          payment:
            order.payment,
        },

        timeline,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   STRIPE WEBHOOK
========================================= */

router.post(
  '/stripe-webhook',
  async (req, res, next) => {
    try {
      const stripe =
        getStripe()

      const sig =
        req.headers[
          'stripe-signature'
        ]

      if (!sig) {
        return res.status(400).json({
          success: false,
          message:
            'Missing stripe-signature header',
        })
      }

      const webhookSecret =
        process.env
          .STRIPE_WEBHOOK_SECRET

      if (!webhookSecret) {
        return res.status(500).json({
          success: false,
          message:
            'Missing STRIPE_WEBHOOK_SECRET',
        })
      }

      const event =
        stripe.webhooks.constructEvent(
          req.body,
          sig,
          webhookSecret
        )

      if (
        event.type ===
        'payment_intent.succeeded'
      ) {
        const paymentIntent =
          event.data.object

        const orderId =
          paymentIntent.metadata
            ?.orderId

        if (orderId) {
          const updated =
            await Order.findById(
              orderId
            )

          if (updated) {
            updated.payment.status =
              'paid'

            updated.orderStatus =
              'processing'

            updated.tracking =
              updated.tracking || []

            updated.tracking.push(
              makeTrackingEvent(
                'confirmed',
                'Payment succeeded (Stripe)'
              )
            )

            await updated.save()

            // CLEAR USER CART
            await User.findByIdAndUpdate(
              updated.user,
              {
                $set: {
                  cart: [],
                },
              }
            )
          }
        }
      }

      return res.json({
        success: true,
      })
    } catch (err) {
      return next(err)
    }
  }
)

export default router