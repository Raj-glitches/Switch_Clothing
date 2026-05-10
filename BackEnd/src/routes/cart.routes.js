import { Router } from 'express'
import mongoose from 'mongoose'

import { requireAuth } from '../middleware/auth.js'
import { User } from '../models/User.js'
import { Product } from '../models/Product.js'

const router = Router()

// Cart is stored as: user.cart = [{ productId, qty }]
// NOTE: userSchema currently does not define cart. We'll store it dynamically.

function normalizeProductId(productId) {
  const pid = String(productId || '').trim()
  if (!pid || !mongoose.isValidObjectId(pid)) return null
  return pid
}

router.get('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id || req.user.sub
    const user = await User.findById(userId).lean()
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    const cart = Array.isArray(user.cart) ? user.cart : []

    // Hydrate products
    const productIds = cart.map((c) => c.productId).filter(Boolean)
    const products = productIds.length
      ? await Product.find({ _id: { $in: productIds }, isDeleted: { $ne: true } }).lean()
      : []

    const byId = new Map(products.map((p) => [String(p._id), p]))

    const items = cart
      .map((c) => {
        const p = byId.get(String(c.productId))
        if (!p) return null
        return {
          productId: p._id,
          qty: Number(c.qty || 0),
          product: p,
        }
      })
      .filter(Boolean)

    return res.json({ success: true, items })
  } catch (err) {
    return next(err)
  }
})

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id || req.user.sub
    const { productId, qty } = req.body || {}

    const pid = normalizeProductId(productId)
    const q = Math.max(1, Number(qty || 1))

    if (!pid) return res.status(400).json({ success: false, message: 'Valid productId is required' })

    const product = await Product.findOne({ _id: pid, isDeleted: { $ne: true } }).lean()
    if (!product) return res.status(404).json({ success: false, message: 'Product not found' })

    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    user.cart = Array.isArray(user.cart) ? user.cart : []

    const existing = user.cart.find((c) => String(c.productId) === pid)
    if (existing) {
      existing.qty = Number(existing.qty || 0) + q
    } else {
      user.cart.push({ productId: pid, qty: q })
    }

    await user.save()

    return res.json({ success: true })
  } catch (err) {
    return next(err)
  }
})

router.patch('/', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id || req.user.sub
    const { productId, qty } = req.body || {}

    const pid = normalizeProductId(productId)
    const q = Number(qty)

    if (!pid) return res.status(400).json({ success: false, message: 'Valid productId is required' })

    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    user.cart = Array.isArray(user.cart) ? user.cart : []

    const existing = user.cart.find((c) => String(c.productId) === pid)
    if (!existing) return res.status(404).json({ success: false, message: 'Cart item not found' })

    if (!Number.isFinite(q)) return res.status(400).json({ success: false, message: 'qty must be a number' })

    if (q <= 0) {
      user.cart = user.cart.filter((c) => String(c.productId) !== pid)
    } else {
      existing.qty = Math.floor(q)
    }

    await user.save()

    return res.json({ success: true })
  } catch (err) {
    return next(err)
  }
})

router.delete('/:productId', requireAuth, async (req, res, next) => {
  try {
    const userId = req.user.userId || req.user.id || req.user.sub
    const { productId } = req.params

    const pid = normalizeProductId(productId)
    if (!pid) return res.status(400).json({ success: false, message: 'Valid productId is required' })

    const user = await User.findById(userId)
    if (!user) return res.status(404).json({ success: false, message: 'User not found' })

    user.cart = Array.isArray(user.cart) ? user.cart : []
    user.cart = user.cart.filter((c) => String(c.productId) !== pid)

    await user.save()
    return res.json({ success: true })
  } catch (err) {
    return next(err)
  }
})

export default router

