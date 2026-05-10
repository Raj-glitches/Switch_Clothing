import dotenv from 'dotenv'
dotenv.config()

import express from 'express'
import cors from 'cors'
import morgan from 'morgan'
import rateLimit from 'express-rate-limit'
import mongoose from 'mongoose'

import authRoutes from './routes/auth.routes.js'
import productRoutes from './routes/product.routes.js'
import orderRoutes from './routes/order.routes.js'
import adminRoutes from './routes/admin.routes.js'
import cartRoutes from './routes/cart.routes.js'
import wishlistRoutes from './routes/wishlist.routes.js'

import { errorHandler } from './middleware/errorHandler.js'

const app = express()

/* ======================================
   ENV
====================================== */

const PORT =
  process.env.PORT || 5000

const MONGODB_URI =
  process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error(
    'Missing MONGODB_URI in environment'
  )
}

/* ======================================
   CORS
====================================== */

app.use(
  cors({
    origin: [
      'http://localhost:5173',
      'http://localhost:5174',
    ],
    credentials: true,
  })
)

/* ======================================
   STRIPE WEBHOOK RAW BODY
====================================== */

app.use(
  (
    req,
    res,
    next
  ) => {
    if (
      req.originalUrl ===
      '/api/orders/stripe-webhook'
    ) {
      return express.raw({
        type: 'application/json',
      })(
        req,
        res,
        next
      )
    }

    return next()
  }
)

/* ======================================
   BODY PARSER
====================================== */

app.use(
  express.json({
    limit: '2mb',
  })
)

app.use(
  express.urlencoded({
    extended: true,
  })
)

/* ======================================
   LOGGER
====================================== */

app.use(
  morgan('dev')
)

/* ======================================
   RATE LIMITER
====================================== */

app.use(
  rateLimit({
    windowMs:
      15 *
      60 *
      1000,

    limit: 200,

    standardHeaders: true,

    legacyHeaders: false,
  })
)

/* ======================================
   HEALTH CHECK
====================================== */

app.get(
  '/health',
  (req, res) => {
    return res.json({
      ok: true,
      service:
        'switch-clothing-api',
    })
  }
)

/* ======================================
   API ROUTES
====================================== */

app.use(
  '/api/auth',
  authRoutes
)

app.use(
  '/api/products',
  productRoutes
)

app.use(
  '/api/orders',
  orderRoutes
)

app.use(
  '/api/admin',
  adminRoutes
)

app.use(
  '/api/cart',
  cartRoutes
)

app.use(
  '/api/wishlist',
  wishlistRoutes
)

/* ======================================
   ERROR HANDLER
====================================== */

app.use(errorHandler)

/* ======================================
   DATABASE
====================================== */

try {
  await mongoose.connect(
    MONGODB_URI
  )

  console.log(
    'MongoDB Connected'
  )

  app.listen(
    PORT,
    () => {
      console.log(
        `Switch Clothing API running on port ${PORT}`
      )
    }
  )
} catch (error) {
  console.error(
    'MongoDB connection failed:',
    error.message
  )

  process.exit(1)
}