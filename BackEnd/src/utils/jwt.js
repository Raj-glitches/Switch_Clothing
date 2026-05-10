import jwt from 'jsonwebtoken'

/* ======================================
   ACCESS TOKEN
====================================== */

export function signAccessToken(
  payload
) {
  const secret =
    process.env
      .JWT_ACCESS_SECRET

  if (!secret) {
    throw new Error(
      'Missing JWT_ACCESS_SECRET in environment'
    )
  }

  return jwt.sign(
    payload,
    secret,
    {
      expiresIn:
        process.env
          .JWT_ACCESS_EXPIRES_IN ||
        '15m',
    }
  )
}

export function verifyAccessToken(
  token
) {
  const secret =
    process.env
      .JWT_ACCESS_SECRET

  if (!secret) {
    throw new Error(
      'Missing JWT_ACCESS_SECRET in environment'
    )
  }

  return jwt.verify(
    token,
    secret
  )
}

/* ======================================
   REFRESH TOKEN
====================================== */

export function signRefreshToken(
  payload
) {
  const secret =
    process.env
      .JWT_REFRESH_SECRET

  if (!secret) {
    throw new Error(
      'Missing JWT_REFRESH_SECRET in environment'
    )
  }

  return jwt.sign(
    payload,
    secret,
    {
      expiresIn:
        process.env
          .JWT_REFRESH_EXPIRES_IN ||
        '7d',
    }
  )
}

export function verifyRefreshToken(
  token
) {
  const secret =
    process.env
      .JWT_REFRESH_SECRET

  if (!secret) {
    throw new Error(
      'Missing JWT_REFRESH_SECRET in environment'
    )
  }

  return jwt.verify(
    token,
    secret
  )
}