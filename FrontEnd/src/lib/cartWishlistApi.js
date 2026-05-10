import { httpClient } from './httpClient'

export async function addToCart({ productId, qty = 1 }) {
  return httpClient.post('/api/cart', {
    productId,
    qty,
  })
}

export async function getCart() {
  return httpClient.get('/api/cart')
}

export async function updateCartItem({ productId, qty }) {
  return httpClient.patch('/api/cart', {
    productId,
    qty,
  })
}

export async function removeFromCart(productId) {
  return httpClient.del(`/api/cart/${productId}`)
}

export async function toggleWishlist(productId) {
  return httpClient.post('/api/wishlist', {
    productId,
  })
}

export async function getWishlist() {
  return httpClient.get('/api/wishlist')
}

export async function removeFromWishlist(productId) {
  return httpClient.del(`/api/wishlist/${productId}`)
}