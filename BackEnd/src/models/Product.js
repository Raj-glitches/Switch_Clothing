import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    brand: { type: String, trim: true },

    description: { type: String, default: '' },

    category: { type: String, index: true },

    price: { type: Number, required: true, min: 0 },
    compareAtPrice: { type: Number, min: 0 },

    stock: { type: Number, default: 0, min: 0 },

    images: [{ type: String }],

    isFeatured: { type: Boolean, default: false },
    isTrending: { type: Boolean, default: false },
    isAvailable: { type: Boolean, default: true },

    ratingAvg: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },

    soldCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const Product = mongoose.model('Product', productSchema);


