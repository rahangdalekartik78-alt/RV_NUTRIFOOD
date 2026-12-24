import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { handleRazorpayWebhook } from '../services/paymentService.js';

const router = Router();

// Mounted with express.raw({ type: 'application/json' }) in app.js
router.post(
  '/razorpay',
  asyncHandler(async (req, res) => {
    const signature = req.get('x-razorpay-signature') || '';
    const eventHeaderId = req.get('x-razorpay-event-id') || '';
    const result = await handleRazorpayWebhook({
      rawBody: req.body,
      signature,
      eventHeaderId,
    });
    res.json({ success: true, ...result });
  })
);

export default router;
