import { Router } from 'express'
import mongoose from 'mongoose'

import { requireAuth } from '../middleware/auth.js'
import { User } from '../models/User.js'
import { Product } from '../models/Product.js'

const router = Router()

function normalizeProductId(productId) {
  const pid = String(productId || '').trim()

  if (!pid || !mongoose.isValidObjectId(pid)) {
    return null
  }

  return pid
}

/* =========================================
   GET WISHLIST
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

      const user =
        await User.findById(userId)
          .populate('wishlist')
          .lean()

      if (!user) {
        return res.status(404).json({
          success: false,
          message: 'User not found',
        })
      }

      return res.json({
        success: true,
        items:
          user.wishlist || [],
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   TOGGLE WISHLIST
========================================= */

router.post(
  '/',
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      const {
        productId,
      } = req.body || {}

      const pid =
        normalizeProductId(
          productId
        )

      if (!pid) {
        return res.status(400).json({
          success: false,
          message:
            'Valid productId required',
        })
      }

      const product =
        await Product.findById(
          pid
        ).lean()

      if (!product) {
        return res.status(404).json({
          success: false,
          message:
            'Product not found',
        })
      }

      const user =
        await User.findById(
          userId
        )

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            'User not found',
        })
      }

      user.wishlist =
        Array.isArray(
          user.wishlist
        )
          ? user.wishlist
          : []

      const exists =
        user.wishlist.some(
          (id) =>
            String(id) === pid
        )

      if (exists) {
        user.wishlist =
          user.wishlist.filter(
            (id) =>
              String(id) !== pid
          )
      } else {
        user.wishlist.push(pid)
      }

      await user.save()

      return res.json({
        success: true,
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* =========================================
   REMOVE WISHLIST ITEM
========================================= */

router.delete(
  '/:productId',
  requireAuth,
  async (req, res, next) => {
    try {
      const userId =
        req.user.userId ||
        req.user.id ||
        req.user.sub

      const {
        productId,
      } = req.params

      const pid =
        normalizeProductId(
          productId
        )

      if (!pid) {
        return res.status(400).json({
          success: false,
          message:
            'Valid productId required',
        })
      }

      const user =
        await User.findById(
          userId
        )

      if (!user) {
        return res.status(404).json({
          success: false,
          message:
            'User not found',
        })
      }

      user.wishlist =
        (user.wishlist || []).filter(
          (id) =>
            String(id) !== pid
        )

      await user.save()

      return res.json({
        success: true,
      })
    } catch (err) {
      return next(err)
    }
  }
)

export default router