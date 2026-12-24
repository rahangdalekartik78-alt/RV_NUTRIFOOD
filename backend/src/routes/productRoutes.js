import { Router } from 'express';
import { asyncHandler } from '../utils/errors.js';
import {
  addProductReview,
  getPublicProductBySlug,
  listCategories,
  listPublicProducts,
} from '../services/productService.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { reviewSchema } from '../validators/schemas.js';
import { getStoreSettings } from '../services/settingsService.js';

const router = Router();

// GET /api/categories
router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await listCategories();
    res.json({ success: true, categories });
  })
);

// GET /api/products
router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const data = await listPublicProducts(req.query);
    res.json({ success: true, ...data });
  })
);

// GET /api/products/:slug
router.get(
  '/products/:slug',
  asyncHandler(async (req, res) => {
    const data = await getPublicProductBySlug(req.params.slug);
    res.json({ success: true, ...data });
  })
);

// POST /api/products/:slug/reviews
router.post(
  '/products/:slug/reviews',
  requireAuth,
  validateBody(reviewSchema),
  asyncHandler(async (req, res) => {
    const review = await addProductReview({
      productId: req.params.slug,
      userId: req.user.id,
      ...req.body,
    });
    res.status(201).json({ success: true, review });
  })
);

// GET /api/store-info (non-sensitive public settings)
router.get(
  '/store-info',
  asyncHandler(async (_req, res) => {
    const settings = await getStoreSettings();
    res.json({
      success: true,
      store: {
        storeName: settings.storeName,
        storeEmail: settings.storeEmail,
        storePhone: settings.storePhone,
        storeAddress: settings.storeAddress,
        shippingFeePaise: settings.shippingFeePaise,
        freeShippingAbovePaise: settings.freeShippingAbovePaise,
        taxRatePercent: settings.taxRatePercent,
        estimatedDeliveryText: settings.estimatedDeliveryText,
        returnWindowDays: settings.returnWindowDays,
      },
    });
  })
);

export default router;
