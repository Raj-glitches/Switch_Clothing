import {
  verifyAccessToken,
} from '../utils/jwt.js'

/* ======================================
   REQUIRE AUTH
====================================== */

export function requireAuth(
  req,
  res,
  next
) {
  try {
    const authHeader =
      req.headers.authorization

    const token =
      authHeader?.startsWith(
        'Bearer '
      )
        ? authHeader.slice(7)
        : null

    if (!token) {
      return res
        .status(401)
        .json({
          success: false,
          message:
            'Authentication required',
        })
    }

    const payload =
      verifyAccessToken(
        token
      )

    req.user = payload

    return next()
  } catch (error) {
    return res
      .status(401)
      .json({
        success: false,
        message:
          'Invalid or expired token',
      })
  }
}

/* ======================================
   REQUIRE ROLE
====================================== */

export function requireRole(
  roles = []
) {
  return (
    req,
    res,
    next
  ) => {
    const role =
      req.user?.role

    if (!role) {
      return res
        .status(403)
        .json({
          success: false,
          message:
            'Forbidden',
        })
    }

    if (
      !roles.includes(
        role
      )
    ) {
      return res
        .status(403)
        .json({
          success: false,
          message:
            'Access denied',
        })
    }

    return next()
  }
}