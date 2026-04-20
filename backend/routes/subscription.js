import crypto from 'crypto';
import express from 'express';
import Razorpay from 'razorpay';
import Stripe from 'stripe';
import { supabaseAdmin } from '../lib/supabaseAdmin.js';

const router = express.Router();

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID,
  key_secret: process.env.RAZORPAY_KEY_SECRET
});

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

const PRICES = {
  pro: { in: 49900, intl: 900 },
  elite: { in: 99900, intl: 1900 }
};

router.post('/create', async (req, res) => {
  const { plan, region = 'in' } = req.body;
  if (!PRICES[plan]) return res.status(400).json({ error: 'Invalid plan' });

  if (region === 'in') {
    const order = await razorpay.orders.create({
      amount: PRICES[plan].in,
      currency: 'INR',
      receipt: `clarix_${Date.now()}`
    });
    return res.json({ provider: 'razorpay', order });
  }

  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    line_items: [{
      price_data: {
        currency: 'usd',
        product_data: { name: `Clarix ${plan} monthly` },
        unit_amount: PRICES[plan].intl
      },
      quantity: 1
    }],
    success_url: `${process.env.FRONTEND_URL}/account?payment=success`,
    cancel_url: `${process.env.FRONTEND_URL}/pricing?payment=cancelled`
  });

  res.json({ provider: 'stripe', checkoutUrl: session.url });
});

router.post('/verify', async (req, res) => {
  const userId = req.user.id;
  const { provider, plan, razorpay_payment_id, razorpay_order_id, razorpay_signature } = req.body;

  if (provider === 'razorpay') {
    const body = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expected = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET).update(body).digest('hex');

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: 'Payment signature mismatch' });
    }
  }

  await supabaseAdmin.from('users').update({ plan }).eq('id', userId);

  const startDate = new Date();
  const endDate = new Date(startDate);
  endDate.setMonth(endDate.getMonth() + 1);

  await supabaseAdmin.from('subscriptions').insert({
    user_id: userId,
    plan,
    status: 'active',
    start_date: startDate.toISOString(),
    end_date: endDate.toISOString(),
    payment_id: razorpay_payment_id || `stripe-${Date.now()}`
  });

  res.json({ ok: true });
});

export default router;
