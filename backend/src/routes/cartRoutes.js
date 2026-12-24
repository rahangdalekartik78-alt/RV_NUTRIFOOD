import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import { optionalAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  addCartItemSchema,
  applyCouponSchema,
  updateCartItemSchema,
} from '../validators/schemas.js';
import {
  GUEST_CART_COOKIE_NAME,
  generateRandomToken,
  getCookieOptions,
} from '../utils/crypto.js';
import {
  addCartItem,
  applyCouponToCart,
  getCartSummary,
  removeCartItem,
  removeCouponFromCart,
  updateCartItemQty,
} from '../services/cartService.js';

const router = Router();

function resolveCartOwner(req, res) {
  if (req.user) {
    return { userId: req.user.id };
  }
  let sessionId = req.cookies?.[GUEST_CART_COOKIE_NAME];
  if (!sessionId) {
    sessionId = `guest_${generateRandomToken(16)}`;
    res.cookie(
      GUEST_CART_COOKIE_NAME,
      sessionId,
      getCookieOptions({ remember: true, maxAgeMs: 30 * 24 * 60 * 60 * 1000 })
    );
  }
  return { sessionId };
}

router.use(optionalAuth);

// GET /api/cart
router.get(
  '/',
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await getCartSummary(owner);
    res.json({ success: true, cart });
  })
);

// POST /api/cart/items
router.post(
  '/items',
  validateBody(addCartItemSchema),
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await addCartItem(owner, req.body);
    res.status(201).json({ success: true, cart });
  })
);

// PATCH /api/cart/items/:id
router.patch(
  '/items/:id',
  validateBody(updateCartItemSchema),
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await updateCartItemQty(owner, req.params.id, req.body.quantity);
    res.json({ success: true, cart });
  })
);

// DELETE /api/cart/items/:id
router.delete(
  '/items/:id',
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await removeCartItem(owner, req.params.id);
    res.json({ success: true, cart });
  })
);

// POST /api/cart/coupon
router.post(
  '/coupon',
  validateBody(applyCouponSchema),
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await applyCouponToCart(owner, req.body.code);
    res.json({ success: true, cart });
  })
);

// DELETE /api/cart/coupon
router.delete(
  '/coupon',
  asyncHandler(async (req, res) => {
    const owner = resolveCartOwner(req, res);
    const cart = await removeCouponFromCart(owner);
    res.json({ success: true, cart });
  })
);

export default router;
