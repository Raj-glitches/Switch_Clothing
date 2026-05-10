import { Router } from 'express'
import bcrypt from 'bcryptjs'

import { User } from '../models/User.js'
import { signAccessToken } from '../utils/jwt.js'

const router = Router()

function normalizeMobile(mobile) {
  if (!mobile) return null

  const digits = String(mobile)
    .trim()
    .replace(/\D/g, '')

  return digits || null
}

function normalizeEmail(email) {
  if (!email) return null

  return String(email)
    .trim()
    .toLowerCase()
}

function safeRole(user) {
  return user?.role || 'user'
}

/* ======================================================
   REGISTER
====================================================== */

router.post(
  '/register',
  async (req, res, next) => {
    try {
      const {
        email,
        mobile,
        password,
      } = req.body || {}

      const e =
        normalizeEmail(email)

      const m =
        normalizeMobile(mobile)

      if (!e && !m) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Email or mobile required',
          })
      }

      if (
        password &&
        password.length < 6
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Password must be at least 6 characters',
          })
      }

      const existing =
        await User.findOne({
          $or: [
            e
              ? {
                  email: e,
                }
              : null,
            m
              ? {
                  mobile: m,
                }
              : null,
          ].filter(Boolean),
        })

      if (existing) {
        return res
          .status(409)
          .json({
            success: false,
            message:
              'User already exists',
          })
      }

      const passwordHash =
        password
          ? await bcrypt.hash(
              password,
              10
            )
          : undefined

      const user =
        await User.create({
          email:
            e || undefined,
          mobile:
            m || undefined,
          passwordHash,
          authProvider:
            'local',
        })

      const token =
        signAccessToken({
          userId:
            user._id.toString(),
          role:
            safeRole(user),
        })

      return res
        .status(201)
        .json({
          success: true,
          token,
          user: {
            id: user._id,
            email:
              user.email,
            mobile:
              user.mobile,
            role:
              user.role,
          },
        })
    } catch (err) {
      return next(err)
    }
  }
)

/* ======================================================
   EMAIL LOGIN
====================================================== */

router.post(
  '/login',
  async (req, res, next) => {
    try {
      const {
        email,
        password,
      } = req.body || {}

      const e =
        normalizeEmail(email)

      if (!e || !password) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Email and password required',
          })
      }

      const user =
        await User.findOne({
          email: e,
        })

      if (!user) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              'User not found',
          })
      }

      if (
        !user.passwordHash
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Password login unavailable',
          })
      }

      const valid =
        await bcrypt.compare(
          password,
          user.passwordHash
        )

      if (!valid) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Invalid credentials',
          })
      }

      const token =
        signAccessToken({
          userId:
            user._id.toString(),
          role:
            safeRole(user),
        })

      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          email:
            user.email,
          mobile:
            user.mobile,
          role:
            user.role,
        },
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* ======================================================
   OTP LOGIN
====================================================== */

router.post(
  '/login/otp',
  async (req, res, next) => {
    try {
      const {
        mobile,
        otp,
      } = req.body || {}

      const m =
        normalizeMobile(mobile)

      if (!m) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Mobile required',
          })
      }

      let user =
        await User.findOne({
          mobile: m,
        })

      /* REQUEST OTP */

      if (!otp) {
        const otpCode =
          String(
            Math.floor(
              100000 +
                Math.random() *
                  900000
            )
          )

        const otpHash =
          await bcrypt.hash(
            otpCode,
            10
          )

        const otpExpiresAt =
          new Date(
            Date.now() +
              10 * 60 * 1000
          )

        if (!user) {
          user =
            await User.create({
              mobile: m,
              otpHash,
              otpExpiresAt,
              authProvider:
                'local',
            })
        } else {
          user.otpHash =
            otpHash

          user.otpExpiresAt =
            otpExpiresAt

          await user.save()
        }

        return res.json({
          success: true,
          otpSent: true,
          otp:
            process.env
              .NODE_ENV !==
            'production'
              ? otpCode
              : undefined,
        })
      }

      /* VERIFY OTP */

      if (!user) {
        return res
          .status(404)
          .json({
            success: false,
            message:
              'User not found',
          })
      }

      if (
        !user.otpHash ||
        !user.otpExpiresAt
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'OTP expired',
          })
      }

      if (
        user.otpExpiresAt.getTime() <
        Date.now()
      ) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'OTP expired',
          })
      }

      const valid =
        await bcrypt.compare(
          String(otp),
          user.otpHash
        )

      if (!valid) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'Invalid OTP',
          })
      }

      user.otpHash =
        undefined

      user.otpExpiresAt =
        undefined

      await user.save()

      const token =
        signAccessToken({
          userId:
            user._id.toString(),
          role:
            safeRole(user),
        })

      return res.json({
        success: true,
        token,
        user: {
          id: user._id,
          mobile:
            user.mobile,
          role:
            user.role,
        },
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* ======================================================
   GOOGLE LOGIN
====================================================== */

router.post(
  '/login/google',
  async (req, res, next) => {
    try {
      const { idToken } =
        req.body || {}

      if (!idToken) {
        return res
          .status(400)
          .json({
            success: false,
            message:
              'idToken required',
          })
      }

      let googleId = null
      let email = null

      const devMode =
        process.env
          .NODE_ENV !==
        'production'

      if (
        devMode &&
        idToken.startsWith(
          'dev:'
        )
      ) {
        const parts =
          idToken
            .replace(
              'dev:',
              ''
            )
            .split(':')

        googleId =
          parts[0]

        email =
          decodeURIComponent(
            parts[1] ||
              ''
          )
      } else {
        return res
          .status(501)
          .json({
            success: false,
            message:
              'Google verification not implemented',
          })
      }

      /* =====================================
         FIND EXISTING USER
      ===================================== */

      let user =
        await User.findOne({
          $or: [
            {
              googleId,
            },

            {
              email:
                normalizeEmail(
                  email
                ),
            },
          ],
        })

      /* =====================================
         CREATE USER
      ===================================== */

      if (!user) {
        user =
          await User.create({
            googleId,

            email:
              normalizeEmail(
                email
              ) || undefined,

            authProvider:
              'google',
          })
      } else {
        /* LINK EXISTING ACCOUNT */

        user.googleId =
          googleId

        if (
          !user.email &&
          email
        ) {
          user.email =
            normalizeEmail(
              email
            )
        }

        user.authProvider =
          'google'

        await user.save()
      }

      /* =====================================
         TOKEN
      ===================================== */

      const token =
        signAccessToken({
          userId:
            user._id.toString(),

          role:
            safeRole(user),
        })

      return res.json({
        success: true,

        token,

        user: {
          id: user._id,

          email:
            user.email,

          role:
            user.role,
        },
      })
    } catch (err) {
      return next(err)
    }
  }
)

/* ======================================================
   CURRENT USER
====================================================== */

router.get(
  '/me',
  async (req, res) => {
    return res.json({
      success: true,
    })
  }
)

export default router