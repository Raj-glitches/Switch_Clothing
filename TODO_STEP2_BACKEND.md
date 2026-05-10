# Step 2 Backend: Cart + Wishlist APIs

- Create `BackEnd/src/routes/cart.routes.js`
  - `POST /api/cart` add item
  - `GET /api/cart` list items
  - `PATCH /api/cart` update quantity / remove
  - `DELETE /api/cart/:productId` remove item

- Create `BackEnd/src/routes/wishlist.routes.js`
  - `POST /api/wishlist` add/toggle item
  - `GET /api/wishlist` list wishlist products
  - `DELETE /api/wishlist/:productId` remove item

- Update `BackEnd/src/index.js` to mount:
  - `app.use('/api/cart', cartRoutes)`
  - `app.use('/api/wishlist', wishlistRoutes)`

- Frontend will use these endpoints after they exist.

