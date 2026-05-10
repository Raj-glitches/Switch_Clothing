import { Router } from 'express';
import mongoose from 'mongoose';

import { Product } from '../models/Product.js';

const router = Router();

function toPagination(query) {
  const page = Math.max(1, Number.parseInt(query.page || '1', 10));
  const limit = Math.min(100, Math.max(1, Number.parseInt(query.limit || '12', 10)));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
}

function buildProductFilters(query) {
  const filters = { isDeleted: { $ne: true } };

  if (query.category) filters.category = String(query.category);
  if (query.isFeatured !== undefined)
    filters.isFeatured = query.isFeatured === 'true' || query.isFeatured === '1';
  if (query.isTrending !== undefined)
    filters.isTrending = query.isTrending === 'true' || query.isTrending === '1';
  if (query.isAvailable !== undefined)
    filters.isAvailable = query.isAvailable === 'true' || query.isAvailable === '1';

  if (query.search) {
    const q = String(query.search).trim();
    if (q) {
      filters.$or = [
        { title: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }
  }

  return filters;
}

router.get('/', async (req, res, next) => {
  try {
    const { limit, skip, page } = toPagination(req.query);
    const filters = buildProductFilters(req.query);

    const [items, total] = await Promise.all([
      Product.find(filters)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      Product.countDocuments(filters),
    ]);

    return res.json({
      success: true,
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
      items,
    });
  } catch (err) {
    return next(err);
  }
});

router.get('/:productId', async (req, res, next) => {
  try {
    const { productId } = req.params;

    if (!mongoose.isValidObjectId(productId)) {
      return res.status(400).json({ success: false, message: 'Invalid productId' });
    }

    const product = await Product.findOne({ _id: productId, isDeleted: { $ne: true } }).lean();

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found' });
    }

    return res.json({ success: true, product });
  } catch (err) {
    return next(err);
  }
});

export default router;

