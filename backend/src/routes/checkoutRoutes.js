import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { checkoutLimiter } from '../middleware/rateLimiter.js';
import {
  checkoutSchema,
  createPaymentOrderSchema,
  verifyPaymentSchema,
} from '../validators/schemas.js';
import { createCheckoutOrder } from '../services/orderService.js';
import {
  createRazorpayOrderForCustomer,
  verifyAndCapturePayment,
} from '../services/paymentService.js';
import { env } from '../config/env.js';

const router = Router();

// POST /api/checkout
router.post(
  '/checkout',
  requireAuth,
  checkoutLimiter,
  validateBody(checkoutSchema),
  asyncHandler(async (req, res) => {
    const result = await createCheckoutOrder({
      userId: req.user.id,
      ...req.body,
    });
    res.status(result.reused ? 200 : 201).json({
      success: true,
      reused: result.reused,
      order: result.order,
      razorpayConfigured: env.isRazorpayConfigured,
    });
  })
);

// POST /api/payments/create-order
router.post(
  '/payments/create-order',
  requireAuth,
  checkoutLimiter,
  validateBody(createPaymentOrderSchema),
  asyncHandler(async (req, res) => {
    const paymentOrder = await createRazorpayOrderForCustomer({
      userId: req.user.id,
      orderId: req.body.orderId,
    });
    res.json({ success: true, paymentOrder });
  })
);

// POST /api/payments/verify
router.post(
  '/payments/verify',
  requireAuth,
  checkoutLimiter,
  validateBody(verifyPaymentSchema),
  asyncHandler(async (req, res) => {
    const verification = await verifyAndCapturePayment({
      userId: req.user.id,
      orderId: req.body.orderId,
      razorpayOrderId: req.body.razorpay_order_id,
      razorpayPaymentId: req.body.razorpay_payment_id,
      razorpaySignature: req.body.razorpay_signature,
    });
    res.json({ success: true, ...verification });
  })
);

export default router;
