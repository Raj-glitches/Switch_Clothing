# SwitchClothing - Implementation TODO

## Step 1 — Auth UI (OTP flow + Google sign-in)
- [x] Implement OTP send + verify in backend; create JWT issuance and refresh token support as needed.

- [ ] Implement Google login in backend; verify Google token, upsert user, issue JWT.
- [x] Update frontend `LoginPage` to support: email/mobile entry → request OTP → verify OTP → store token.
- [x] Add Google sign-in button in frontend (dev-token fallback).
- [x] Extend frontend `authApi.js` with OTP + Google API calls.
- [ ] Validate auth flow end-to-end; ensure ProtectedRoute works.


## Step 2 — Product search/filter + product details (add-to-cart / wishlist)
- [ ] Implement real filter UI in `FrontEnd/src/components/Filters.jsx` (search + category/flags).
- [ ] Wire filters into `FrontEnd/src/pages/ProductListPage.jsx` (query params → backend /products).

- [ ] Update `ProductDetailsPage` to call backend cart/wishlist endpoints on button clicks.
- [ ] Implement/verify cart page UI `CartPage.jsx` (items, totals, remove/update quantity).
- [ ] Implement wishlist page UI `WishlistPage.jsx` (view + remove).
- [ ] Add/verify frontend API helpers for cart/wishlist.

## Step 3 — Checkout UI (Stripe vs COD)
- [x] Implement payment method toggle + shipping address in `CheckoutPage.jsx` (with responsive/animated polish).
- [x] Connect Stripe/COD submit flow to backend `POST /api/orders/checkout` (client side confirmation attempt).

- [ ] For Stripe: request PaymentIntent (backend `/orders/checkout`) → confirm payment on frontend.
- [ ] For COD: submit order with paymentMethod=cod.
- [ ] Validate order timeline/track page integration.
- [ ] Verify full checkout flows in both payment methods.


