import mongoose from 'mongoose'

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },

    mobile: {
      type: String,
      trim: true,
    },

    // Password login
    passwordHash: {
      type: String,
    },

    // Auth provider
    authProvider: {
      type: String,
      enum: ['local', 'google'],
      default: 'local',
    },

    // Google OAuth
    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    // User role
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },

    // OTP fields
    otpHash: {
      type: String,
    },

    otpExpiresAt: {
      type: Date,
    },

    // Wishlist
    wishlist: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Product',
      },
    ],

    // Cart
    cart: [
      {
        productId: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Product',
          required: true,
        },

        qty: {
          type: Number,
          default: 1,
          min: 1,
        },
      },
    ],

    // Refresh tokens
    refreshTokens: [
      {
        type: String,
      },
    ],

    // User status
    isBlocked: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
)

// Unique indexes
userSchema.index(
  { email: 1 },
  {
    unique: true,
    sparse: true,
  }
)

userSchema.index(
  { mobile: 1 },
  {
    unique: true,
    sparse: true,
  }
)

export const User = mongoose.model(
  'User',
  userSchema
)