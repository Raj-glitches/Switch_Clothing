import mongoose from 'mongoose'
import dotenv from 'dotenv'
import bcrypt from 'bcryptjs'

import { Product } from './src/models/Product.js'
import { User } from './src/models/User.js'

dotenv.config()

const MONGODB_URI =
  process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error(
    'Missing MONGODB_URI in environment'
  )
}

function sampleProducts() {
  return [
    {
      title:
        'Air Knit Jacket',

      brand: 'SwitchWear',

      description:
        'Lightweight knit jacket with a clean silhouette.',

      category:
        'Outerwear',

      price: 129,

      compareAtPrice:
        159,

      stock: 24,

      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
      ],

      isFeatured: true,
      isTrending: true,
      isAvailable: true,

      ratingAvg: 4.6,
      ratingCount: 58,
      soldCount: 140,
    },

    {
      title:
        'Studio Overshirt',

      brand: 'SwitchWear',

      description:
        'A structured overshirt for everyday layering.',

      category: 'Tops',

      price: 89,

      compareAtPrice:
        109,

      stock: 18,

      images: [
        'https://images.unsplash.com/photo-1512436991641-6745cdb1723f',
      ],

      isFeatured: true,
      isTrending: false,
      isAvailable: true,

      ratingAvg: 4.4,
      ratingCount: 41,
      soldCount: 96,
    },

    {
      title:
        'Runway Sneakers',

      brand: 'SwitchWear',

      description:
        'Cushioned comfort with a premium finish.',

      category: 'Shoes',

      price: 119,

      compareAtPrice:
        149,

      stock: 32,

      images: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
      ],

      isFeatured: false,
      isTrending: true,
      isAvailable: true,

      ratingAvg: 4.7,
      ratingCount: 74,
      soldCount: 210,
    },

    {
      title:
        'Luxe Cotton Tee',

      brand: 'SwitchWear',

      description:
        'Soft cotton tee with a modern fit.',

      category: 'Tops',

      price: 39,

      compareAtPrice:
        49,

      stock: 60,

      images: [
        'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab',
      ],

      isFeatured: false,
      isTrending: true,
      isAvailable: true,

      ratingAvg: 4.5,
      ratingCount: 120,
      soldCount: 540,
    },

    {
      title:
        'Nebula Chino Pants',

      brand: 'SwitchWear',

      description:
        'Tailored chinos with everyday stretch.',

      category:
        'Bottoms',

      price: 79,

      compareAtPrice:
        99,

      stock: 26,

      images: [
        'https://images.unsplash.com/photo-1473966968600-fa801b869a1a',
      ],

      isFeatured: true,
      isTrending: false,
      isAvailable: true,

      ratingAvg: 4.3,
      ratingCount: 33,
      soldCount: 112,
    },

    {
      title:
        'Shadow Bomber',

      brand: 'SwitchWear',

      description:
        'Classic bomber with an elevated finish.',

      category:
        'Outerwear',

      price: 149,

      compareAtPrice:
        189,

      stock: 12,

      images: [
        'https://images.unsplash.com/photo-1496747611176-843222e1e57c',
      ],

      isFeatured: false,
      isTrending: true,
      isAvailable: true,

      ratingAvg: 4.6,
      ratingCount: 27,
      soldCount: 80,
    },
  ]
}

async function sampleUsers() {
  const passwordHash =
    await bcrypt.hash(
      '123456',
      10
    )

  return [
    {
      email:
        'admin@example.com',

      mobile:
        '5550000001',

      passwordHash,

      authProvider:
        'local',

      role: 'admin',

      isBlocked: false,
    },

    {
      email:
        'user@example.com',

      mobile:
        '5550000002',

      passwordHash,

      authProvider:
        'local',

      role: 'user',

      isBlocked: false,
    },
  ]
}

async function seed() {
  await mongoose.connect(
    MONGODB_URI
  )

  console.log(
    'MongoDB connected'
  )

  // PRODUCTS
  const products =
    sampleProducts()

  for (const p of products) {
    await Product.updateOne(
      { title: p.title },

      {
        $set: {
          ...p,
        },
      },

      {
        upsert: true,
      }
    )
  }

  // USERS
  const users =
    await sampleUsers()

  for (const u of users) {
    await User.updateOne(
      {
        $or: [
          {
            email: u.email,
          },

          {
            mobile:
              u.mobile,
          },
        ],
      },

      {
        $set: {
          ...u,
        },
      },

      {
        upsert: true,
      }
    )
  }

  console.log(
    `Seed complete: ${products.length} products, ${users.length} users`
  )

  console.log(
    'Test Login Credentials:'
  )

  console.log(
    'Email: user@example.com'
  )

  console.log(
    'Password: 123456'
  )

  await mongoose.disconnect()

  console.log(
    'MongoDB disconnected'
  )
}

seed().catch(
  async (err) => {
    console.error(err)

    try {
      await mongoose.disconnect()
    } catch {
      // ignore
    }

    process.exit(1)
  }
)