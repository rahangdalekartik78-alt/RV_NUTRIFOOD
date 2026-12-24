import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { cancelOrderSchema, returnRequestSchema } from '../validators/schemas.js';
import {
  cancelCustomerOrder,
  getCustomerOrderById,
  listCustomerOrders,
} from '../services/orderService.js';
import { requestCustomerRefund } from '../services/refundService.js';

const router = Router();
router.use(requireAuth);

// GET /api/orders
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const data = await listCustomerOrders(req.user.id, req.query);
    res.json({ success: true, ...data });
  })
);

// GET /api/orders/:id
router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await getCustomerOrderById(req.user.id, req.params.id);
    res.json({ success: true, order });
  })
);

// POST /api/orders/:id/cancel
router.post(
  '/:id/cancel',
  validateBody(cancelOrderSchema),
  asyncHandler(async (req, res) => {
    const order = await cancelCustomerOrder(req.user.id, req.params.id, req.body.reason);
    res.json({ success: true, order });
  })
);

// POST /api/orders/:id/return
router.post(
  '/:id/return',
  validateBody(returnRequestSchema),
  asyncHandler(async (req, res) => {
    const refund = await requestCustomerRefund({
      userId: req.user.id,
      orderId: req.params.id,
      ...req.body,
    });
    res.status(201).json({ success: true, refund });
  })
);

export default router;
