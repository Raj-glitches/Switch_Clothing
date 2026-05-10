import Stripe from 'stripe';

const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

export function getStripe() {
  if (!stripeSecretKey) {
    throw new Error('Missing STRIPE_SECRET_KEY in environment');
  }

  return new Stripe(stripeSecretKey, {
    apiVersion: '2024-06-20',
  });
}

