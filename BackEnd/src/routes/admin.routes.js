import { Router } from 'express'
import mongoose from 'mongoose'
import { v2 as cloudinary } from 'cloudinary'

import {
  requireAuth,
  requireRole,
} from '../middleware/auth.js'

import { Product } from '../models/Product.js'
import { Order } from '../models/Order.js'
import { upload } from '../middleware/upload.js'
import { User } from '../models/User.js'

const router = Router()

/* =========================================
   ADMIN MIDDLEWARE
========================================= */

const adminOnly = [
  requireAuth,
  requireRole(['admin']),
]

/* =========================================
   ADMIN CHECK
========================================= */

router.get(
  '/check-admin',
  requireAuth,
  requireRole(['admin']),
  async (req, res) => {
    return res.json({
      success: true,
      message: 'Admin working',
      user: req.user,
    })
  }
)

/* =========================================
   DASHBOARD STATS
========================================= */

router.get(
  '/stats',
  requireAuth,
  requireRole(['admin']),
  async (req, res, next) => {
    try {
      const [
        productsCount,
        ordersCount,
        usersCount,
        blockedUsersCount,
      ] = await Promise.all([
        Product.countDocuments({}),

        Order.countDocuments({
          isDeleted: {
            $ne: true,
          },
        }),

        User.countDocuments({}),

        User.countDocuments({
          isBlocked: true,
        }),
      ])

      return res.json({
        success: true,

        stats: {
          productsCount,
          ordersCount,
          usersCount,
          blockedUsersCount,
        },
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   CLOUDINARY IMAGE UPLOAD
========================================= */

async function uploadImagesToCloudinary(
  files = []
) {
  const uploadPromises =
    files.map((file) => {
      const dataUri = `data:${file.mimetype};base64,${file.buffer.toString(
        'base64'
      )}`

      return cloudinary.uploader.upload(
        dataUri,
        {
          folder:
            'switch-clothing/products',

          resource_type:
            'image',
        }
      )
    })

  const results =
    await Promise.all(
      uploadPromises
    )

  return results.map(
    (r) => r.secure_url
  )
}

/* =========================================
   CREATE PRODUCT
========================================= */

router.post(
  '/products',

  ...adminOnly,

  upload.array(
    'images',
    10
  ),

  async (req, res, next) => {
    try {
      const {
        title,
        brand,
        description,
        category,
        price,
        compareAtPrice,
        stock,
        isFeatured,
        isTrending,
        isAvailable,
      } = req.body

      const parsed = {
        title,
        brand,
        description,
        category,

        price:
          price === undefined
            ? undefined
            : Number(price),

        compareAtPrice:
          compareAtPrice ===
          undefined
            ? undefined
            : Number(
                compareAtPrice
              ),

        stock:
          stock === undefined
            ? undefined
            : Number(stock),

        isFeatured:
          isFeatured ===
            'true' ||
          isFeatured ===
            '1',

        isTrending:
          isTrending ===
            'true' ||
          isTrending ===
            '1',

        isAvailable:
          isAvailable ===
            'true' ||
          isAvailable ===
            '1',
      }

      if (
        !parsed.title ||
        parsed.price ===
          undefined ||
        Number.isNaN(
          parsed.price
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'title and price are required',
          })
      }

      const imageUrls =
        req.files?.length
          ? await uploadImagesToCloudinary(
              req.files
            )
          : []

      const product =
        await Product.create({
          ...parsed,
          images:
            imageUrls,
        })

      return res
        .status(201)
        .json({
          success: true,
          product,
        })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   UPDATE PRODUCT
========================================= */

router.patch(
  '/products/:productId',

  ...adminOnly,

  upload.array(
    'images',
    10
  ),

  async (req, res, next) => {
    try {
      const { productId } =
        req.params

      if (
        !mongoose.isValidObjectId(
          productId
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Invalid productId',
          })
      }

      const product =
        await Product.findOne({
          _id: productId,
          isDeleted: {
            $ne: true,
          },
        })

      if (!product) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              'Product not found',
          })
      }

      const {
        title,
        brand,
        description,
        category,
        price,
        compareAtPrice,
        stock,
        isFeatured,
        isTrending,
        isAvailable,
      } = req.body

      const patch = {}

      if (
        title !== undefined
      )
        patch.title = title

      if (
        brand !== undefined
      )
        patch.brand = brand

      if (
        description !==
        undefined
      )
        patch.description =
          description

      if (
        category !==
        undefined
      )
        patch.category =
          category

      if (
        price !== undefined
      )
        patch.price =
          Number(price)

      if (
        compareAtPrice !==
        undefined
      ) {
        patch.compareAtPrice =
          Number(
            compareAtPrice
          )
      }

      if (
        stock !== undefined
      )
        patch.stock =
          Number(stock)

      if (
        isFeatured !==
        undefined
      ) {
        patch.isFeatured =
          isFeatured ===
            'true' ||
          isFeatured ===
            '1'
      }

      if (
        isTrending !==
        undefined
      ) {
        patch.isTrending =
          isTrending ===
            'true' ||
          isTrending ===
            '1'
      }

      if (
        isAvailable !==
        undefined
      ) {
        patch.isAvailable =
          isAvailable ===
            'true' ||
          isAvailable ===
            '1'
      }

      if (
        req.files &&
        req.files.length > 0
      ) {
        const imageUrls =
          await uploadImagesToCloudinary(
            req.files
          )

        patch.images =
          imageUrls
      }

      const updated =
        await Product.findByIdAndUpdate(
          productId,
          patch,
          {
            new: true,
          }
        ).lean()

      return res.json({
        success: true,
        product: updated,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   BLOCK / UNBLOCK USER
========================================= */

router.patch(
  '/users/:userId',

  ...adminOnly,

  async (req, res, next) => {
    try {
      const { userId } =
        req.params

      if (
        !mongoose.isValidObjectId(
          userId
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Invalid userId',
          })
      }

      const {
        isBlocked,
      } = req.body || {}

      if (
        isBlocked ===
        undefined
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'isBlocked is required',
          })
      }

      const parsedIsBlocked =
        isBlocked === true ||
        isBlocked ===
          'true' ||
        isBlocked === 1 ||
        isBlocked === '1'

      const user =
        await User.findOneAndUpdate(
          {
            _id: userId,
          },

          {
            $set: {
              isBlocked:
                parsedIsBlocked,
            },
          },

          {
            new: true,
          }
        ).lean()

      if (!user) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              'User not found',
          })
      }

      return res.json({
        success: true,
        user,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   UPDATE ORDER STATUS
========================================= */

router.patch(
  '/orders/:orderId/status',

  ...adminOnly,

  async (req, res, next) => {
    try {
      const { orderId } =
        req.params

      if (
        !mongoose.isValidObjectId(
          orderId
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Invalid orderId',
          })
      }

      const {
        orderStatus,
      } = req.body || {}

      if (!orderStatus) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'orderStatus is required',
          })
      }

      const allowed = [
        'pending_payment',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
      ]

      if (
        !allowed.includes(
          orderStatus
        )
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              `Invalid orderStatus. Allowed: ${allowed.join(
                ', '
              )}`,
          })
      }

      const {
        makeTrackingEvent,
        orderStatusToTracking,
      } = await import(
        '../utils/tracking.js'
      )

      const order =
        await Order.findOne({
          _id: orderId,
          isDeleted: {
            $ne: true,
          },
        })

      if (!order) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              'Order not found',
          })
      }

      if (
        !order.tracking ||
        order.tracking.length ===
          0
      ) {
        order.tracking = [
          makeTrackingEvent(
            'pending',
            'Order created'
          ),
        ]
      }

      const inferred =
        orderStatusToTracking(
          orderStatus
        )

      if (
        inferred &&
        !order.tracking.some(
          (e) =>
            e.status ===
            inferred
        )
      ) {
        order.tracking.push(
          makeTrackingEvent(
            inferred,
            `Status updated: ${orderStatus}`
          )
        )
      }

      order.orderStatus =
        orderStatus

      await order.save()

      return res.json({
        success: true,
        order:
          await Order.findById(
            orderId
          ).lean(),
      })
    } catch (err) {
      return next(err)
    }
  }
)

export default router