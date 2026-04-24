const express = require('express');
const router = express.Router();
const Razorpay = require('razorpay');
const crypto = require('crypto');
const verifyToken = require('../middleware/verifyToken');

const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID || 'mock_key',
  key_secret: process.env.RAZORPAY_KEY_SECRET || 'mock_secret',
});

// Create Order
router.post('/create-order', verifyToken, async (req, res) => {
  try {
    const { amount, currency, receipt } = req.body;

    const options = {
      amount: amount * 100, // amount in smallest currency unit (paise)
      currency,
      receipt,
    };

    if (process.env.RAZORPAY_KEY_ID === 'mock_rzp_key' || !process.env.RAZORPAY_KEY_ID) {
      // Return a simulated order if testing without keys
      return res.json({
        id: 'order_mock_' + Date.now(),
        amount: options.amount,
        currency: options.currency,
        receipt: options.receipt
      });
    }

    const order = await razorpay.orders.create(options);
    res.json(order);
  } catch (error) {
    console.error('Error creating order:', error);
    res.status(500).send('Error creating order');
  }
});

const { sendNotifications } = require('../services/notifyService');

// Verify signature
router.post('/verify-signature', verifyToken, async (req, res) => {
  const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;

  try {
    if (process.env.RAZORPAY_KEY_ID === 'mock_rzp_key' || !process.env.RAZORPAY_KEY_ID) {
      // Simulate success
      return res.json({ status: 'ok', message: 'Payment verified successfully (mock)' });
    }

    const body = razorpay_order_id + "|" + razorpay_payment_id;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(body.toString())
      .digest('hex');

    if (expectedSignature === razorpay_signature) {
      // Save booking to Firestore via Admin SDK implicitly handled frontend usually, but let's notify
      await sendNotifications(req.user, { amount: "N/A" });
      res.json({ status: 'ok', message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ status: 'failed', message: 'Invalid signature' });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ status: 'failed', message: 'Error verifying payment' });
  }
});

module.exports = router;
