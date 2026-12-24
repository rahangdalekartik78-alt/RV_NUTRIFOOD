import { z } from 'zod';

const indianPhoneSchema = z
  .string()
  .trim()
  .regex(/^(\+91[\s-]?)?[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number.');

const pincodeSchema = z
  .string()
  .trim()
  .regex(/^[1-9]\d{5}$/, 'Enter a valid 6-digit Indian PIN code.');

export const newPasswordSchema = z
  .string()
  .min(12, 'Password must be at least 12 characters.')
  .refine(
    (password) => Buffer.byteLength(password, 'utf8') <= 72,
    'Password must be no more than 72 UTF-8 bytes.'
  );

const loginPasswordSchema = z.string().min(1, 'Password is required.').refine(
  (password) => Buffer.byteLength(password, 'utf8') <= 72,
  'Password must be no more than 72 UTF-8 bytes.'
);

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Full name must be at least 2 characters.').max(120),
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  phone: z.union([indianPhoneSchema, z.literal(''), z.undefined()]).optional(),
  password: newPasswordSchema,
  remember: z.boolean().optional().default(true),
});

export const loginSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
  password: loginPasswordSchema,
  remember: z.boolean().optional().default(true),
});

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Enter a valid email address.').toLowerCase(),
});

export const resetPasswordSchema = z.object({
  token: z.string().min(16, 'Invalid reset token.'),
  password: newPasswordSchema,
});

export const changePasswordSchema = z.object({
  currentPassword: loginPasswordSchema,
  newPassword: newPasswordSchema,
});

export const profileUpdateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  phone: z.union([indianPhoneSchema, z.literal(''), z.null()]).optional(),
});

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(40).default('Home'),
  fullName: z.string().trim().min(2, 'Full name is required.').max(120),
  phone: indianPhoneSchema,
  email: z.string().trim().email('Valid email is required.').toLowerCase().optional().or(z.literal('')),
  houseNo: z.string().trim().min(1, 'House / Flat number is required.').max(120),
  street: z.string().trim().min(2, 'Street is required.').max(180),
  area: z.string().trim().min(2, 'Area / Locality is required.').max(180),
  city: z.string().trim().min(2, 'City is required.').max(100),
  state: z.string().trim().min(2, 'State is required.').max(100),
  pincode: pincodeSchema,
  landmark: z.string().trim().max(180).optional().or(z.literal('')),
  isDefault: z.boolean().optional().default(false),
});

export const addCartItemSchema = z.object({
  productId: z.string().min(1, 'Product ID is required.'),
  quantity: z.number().int().min(1).max(20).default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(20),
});

export const applyCouponSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
});

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  billingAddress: addressSchema.optional(),
  sameAsShipping: z.boolean().optional().default(true),
  couponCode: z.string().trim().max(40).optional().nullable(),
  customerNote: z.string().trim().max(500).optional().nullable(),
  idempotencyKey: z.string().trim().min(8).max(120).optional(),
  saveAddress: z.boolean().optional().default(false),
});

export const createPaymentOrderSchema = z.object({
  orderId: z.string().min(1, 'Order ID is required.'),
});

export const verifyPaymentSchema = z.object({
  orderId: z.string().min(1),
  razorpay_order_id: z.string().min(1),
  razorpay_payment_id: z.string().min(1),
  razorpay_signature: z.string().min(1),
});

export const cancelOrderSchema = z.object({
  reason: z.string().trim().min(3, 'Please share a brief reason.').max(400),
});

export const returnRequestSchema = z.object({
  reason: z.string().trim().min(5, 'Please explain the return/refund reason.').max(500),
  customerNote: z.string().trim().max(500).optional(),
  amountPaise: z.number().int().positive().optional(),
});

export const reviewSchema = z.object({
  rating: z.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional(),
  comment: z.string().trim().min(5, 'Please write a short review.').max(1000),
});

export const adminProductSchema = z.object({
  sku: z.string().trim().min(2).max(80),
  slug: z.string().trim().min(2).max(120).regex(/^[a-z0-9-]+$/, 'Slug must be lowercase letters, numbers, and hyphens.'),
  name: z.string().trim().min(2).max(180),
  subtitle: z.string().trim().min(2).max(200),
  tagline: z.string().trim().max(240).optional().nullable(),
  description: z.string().trim().min(5).max(3000),
  categoryId: z.string().min(1),
  pricePaise: z.number().int().min(0),
  compareAtPricePaise: z.number().int().min(0).optional().nullable(),
  isPriceConfigured: z.boolean().optional().default(true),
  isDemoPrice: z.boolean().optional().default(false),
  badge: z.string().trim().max(40).optional().nullable(),
  flavour: z.string().trim().max(80).optional().nullable(),
  weight: z.string().trim().max(80).optional().nullable(),
  format: z.string().trim().max(80).optional().nullable(),
  ingredients: z.array(z.string().trim().min(1)).optional().default([]),
  features: z.array(z.string().trim().min(1)).optional().default([]),
  specifications: z
    .array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) }))
    .optional()
    .default([]),
  nutritionInfo: z
    .array(z.object({ label: z.string().trim().min(1), value: z.string().trim().min(1) }))
    .optional()
    .default([]),
  usageDirections: z.string().trim().max(2000).optional().nullable(),
  faqs: z
    .array(z.object({ question: z.string().trim().min(1), answer: z.string().trim().min(1) }))
    .optional()
    .default([]),
  shippingNote: z.string().trim().max(1000).optional().nullable(),
  returnNote: z.string().trim().max(1000).optional().nullable(),
  assetKey: z.string().trim().max(80).optional().nullable(),
  isFeatured: z.boolean().optional().default(false),
  isBestseller: z.boolean().optional().default(false),
  isActive: z.boolean().optional().default(true),
  isVisible: z.boolean().optional().default(true),
  stockQuantity: z.number().int().min(0).optional(),
  lowStockThreshold: z.number().int().min(0).optional(),
});

export const adminOrderUpdateSchema = z.object({
  status: z
    .enum([
      'PENDING',
      'CONFIRMED',
      'PROCESSING',
      'PACKED',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
      'RETURN_REQUESTED',
      'RETURNED',
    ])
    .optional(),
  note: z.string().trim().max(500).optional(),
  trackingNumber: z.string().trim().max(120).optional().nullable(),
  carrier: z.string().trim().max(120).optional().nullable(),
  trackingUrl: z.string().trim().url().optional().nullable().or(z.literal('')),
  estimatedDelivery: z.string().trim().max(160).optional().nullable(),
});

export const adminInventoryUpdateSchema = z.object({
  stockQuantity: z.number().int().min(0),
  lowStockThreshold: z.number().int().min(0).optional(),
  type: z
    .enum(['RESTOCK', 'MANUAL_ADJUSTMENT', 'ORDER_RETURNED'])
    .optional()
    .default('MANUAL_ADJUSTMENT'),
  note: z.string().trim().max(400).optional(),
});

export const adminCouponSchema = z.object({
  code: z.string().trim().min(2).max(40).transform((v) => v.toUpperCase()),
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().max(400).optional().nullable(),
  discountType: z.enum(['PERCENTAGE', 'FIXED']),
  discountValue: z.number().int().positive(),
  minOrderPaise: z.number().int().min(0).default(0),
  maxDiscountPaise: z.number().int().positive().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  perCustomerLimit: z.number().int().positive().default(1),
  startsAt: z.string().datetime().optional().nullable().or(z.literal('')),
  expiresAt: z.string().datetime().optional().nullable().or(z.literal('')),
  isActive: z.boolean().default(true),
  isDemo: z.boolean().default(false),
  productIds: z.array(z.string()).optional().default([]),
  categoryIds: z.array(z.string()).optional().default([]),
});

export const adminRefundProcessSchema = z.object({
  action: z.enum(['APPROVE', 'REJECT', 'UNDER_REVIEW', 'PROCESS']),
  amountPaise: z.number().int().positive().optional(),
  adminNote: z.string().trim().max(500).optional(),
});

export const adminSettingsSchema = z.object({
  storeName: z.string().trim().min(2).max(120),
  storeEmail: z.string().trim().email(),
  storePhone: z.string().trim().max(40).optional().default(''),
  storeAddress: z.string().trim().max(400).optional().default(''),
  gstNumber: z.string().trim().max(40).optional().default(''),
  shippingFeePaise: z.number().int().min(0),
  freeShippingAbovePaise: z.number().int().min(0).optional().nullable(),
  taxRatePercent: z.number().min(0).max(40),
  estimatedDeliveryText: z.string().trim().max(200),
  returnWindowDays: z.number().int().min(0).max(90),
  notifyOnNewOrder: z.boolean(),
  notifyOnLowStock: z.boolean(),
  notifyOnRefundRequest: z.boolean(),
});
