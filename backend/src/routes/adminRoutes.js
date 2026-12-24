import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import {
  invalidateCatalogCaches,
  invalidateDashboardCaches,
} from '../config/redis.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { requireAdmin } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import { productImageUpload } from '../middleware/upload.js';
import {
  adminCouponSchema,
  adminInventoryUpdateSchema,
  adminOrderUpdateSchema,
  adminProductSchema,
  adminRefundProcessSchema,
  adminSettingsSchema,
  changePasswordSchema,
} from '../validators/schemas.js';
import {
  csvEscape,
  paiseToRupees,
  serializeProduct,
} from '../utils/pricing.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';
import { logAdminAction } from '../utils/audit.js';
import {
  getDashboardAnalytics,
  getYearlySales,
} from '../services/adminReportService.js';
import { restoreOrderInventory } from '../services/orderService.js';
import { processAdminRefund } from '../services/refundService.js';
import {
  getStoreSettings,
  updateStoreSettings,
} from '../services/settingsService.js';

const router = Router();
router.use(requireAdmin);

// ============================================================
// ANALYTICS & REPORTS
// ============================================================

router.get(
  '/dashboard',
  asyncHandler(async (req, res) => {
    const data = await getDashboardAnalytics(req.query);
    res.json({ success: true, ...data });
  })
);

router.get(
  '/reports',
  asyncHandler(async (req, res) => {
    const data = await getDashboardAnalytics({
      range: req.query.range || 'year',
      from: req.query.from,
      to: req.query.to,
      includeDemo: req.query.includeDemo ?? 'true',
    });

    if (req.query.format === 'csv') {
      const headers = ['Date', 'Orders', 'Revenue (INR)'];
      const rows = data.charts.dailySales.map((row) =>
        [csvEscape(row.date), csvEscape(row.orders), csvEscape(row.revenue)].join(',')
      );
      const summaryLines = [
        '',
        'Summary Metric,Amount (INR)',
        `Gross Sales,${paiseToRupees(data.kpis.grossSalesPaise)}`,
        `Discounts,${paiseToRupees(data.kpis.discountsPaise)}`,
        `Refunds Completed,${paiseToRupees(data.kpis.refundAmountPaise)}`,
        `Net Sales,${paiseToRupees(data.kpis.netSalesPaise)}`,
        `Tax Collected,${paiseToRupees(data.kpis.taxCollectedPaise)}`,
        `Shipping Revenue,${paiseToRupees(data.kpis.shippingRevenuePaise)}`,
        `Net Revenue,${paiseToRupees(data.kpis.totalRevenuePaise)}`,
      ];
      const csv = [headers.join(','), ...rows, ...summaryLines].join('\n');
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', 'attachment; filename="rv-nutrifoods-sales-report.csv"');
      return res.send(csv);
    }

    res.json({ success: true, ...data });
  })
);

router.get(
  '/sales/yearly',
  asyncHandler(async (req, res) => {
    const data = await getYearlySales(req.query.year);
    res.json({ success: true, ...data });
  })
);

// ============================================================
// PRODUCTS CRUD & IMAGE UPLOAD
// ============================================================

router.get(
  '/categories',
  asyncHandler(async (_req, res) => {
    const categories = await prisma.category.findMany({ orderBy: { sortOrder: 'asc' } });
    res.json({ success: true, categories });
  })
);

router.post(
  '/categories',
  asyncHandler(async (req, res) => {
    const name = String(req.body?.name || '').trim();
    const slug = String(req.body?.slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-')).trim();
    if (!name || !slug) {
      throw new AppError(400, 'Category name and slug are required.', 'VALIDATION_ERROR');
    }
    const category = await prisma.category.create({
      data: { name, slug, description: req.body?.description || null },
    });
    await invalidateCatalogCaches();
    res.status(201).json({ success: true, category });
  })
);

router.get(
  '/products',
  asyncHandler(async (req, res) => {
    const search = String(req.query.search || '').trim();
    const where = { deletedAt: null };
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { sku: { contains: search, mode: 'insensitive' } },
        { slug: { contains: search, mode: 'insensitive' } },
      ];
    }
    const products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
        inventory: true,
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, products: products.map(serializeProduct) });
  })
);

router.post(
  '/products',
  validateBody(adminProductSchema),
  asyncHandler(async (req, res) => {
    const { stockQuantity = 0, lowStockThreshold = 10, ...productData } = req.body;
    const product = await prisma.product.create({
      data: {
        ...productData,
        inventory: {
          create: {
            stockQuantity,
            lowStockThreshold,
            trackInventory: true,
          },
        },
      },
      include: { category: true, images: true, inventory: true },
    });

    await logAdminAction({
      req,
      action: 'PRODUCT_CREATED',
      entityType: 'Product',
      entityId: product.id,
      details: { name: product.name, sku: product.sku },
    });
    await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);

    res.status(201).json({ success: true, product: serializeProduct(product) });
  })
);

router.patch(
  '/products/:id',
  validateBody(adminProductSchema.partial()),
  asyncHandler(async (req, res) => {
    const existing = await prisma.product.findFirst({
      where: { id: req.params.id, deletedAt: null },
      include: { inventory: true },
    });
    if (!existing) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
    }

    const { stockQuantity, lowStockThreshold, ...productData } = req.body;

    const product = await prisma.$transaction(async (tx) => {
      const updated = await tx.product.update({
        where: { id: existing.id },
        data: productData,
        include: { category: true, images: true, inventory: true },
      });

      if (stockQuantity !== undefined || lowStockThreshold !== undefined) {
        const prev = existing.inventory?.stockQuantity ?? 0;
        const nextStock = stockQuantity ?? prev;
        const inv = await tx.inventory.upsert({
          where: { productId: existing.id },
          update: {
            ...(stockQuantity !== undefined ? { stockQuantity: nextStock } : {}),
            ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
          },
          create: {
            productId: existing.id,
            stockQuantity: nextStock,
            lowStockThreshold: lowStockThreshold ?? 10,
          },
        });
        if (stockQuantity !== undefined && nextStock !== prev) {
          await tx.inventoryTransaction.create({
            data: {
              inventoryId: inv.id,
              type: nextStock > prev ? 'RESTOCK' : 'MANUAL_ADJUSTMENT',
              quantityChange: nextStock - prev,
              previousStock: prev,
              newStock: nextStock,
              referenceType: 'ADMIN_PRODUCT_EDIT',
              note: 'Updated via product editor',
              createdById: req.user.id,
            },
          });
        }
      }

      return tx.product.findUnique({
        where: { id: updated.id },
        include: { category: true, images: true, inventory: true },
      });
    });

    await logAdminAction({
      req,
      action: 'PRODUCT_UPDATED',
      entityType: 'Product',
      entityId: product.id,
      details: { name: product.name, changedFields: Object.keys(req.body) },
    });
    await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);

    res.json({ success: true, product: serializeProduct(product) });
  })
);

router.delete(
  '/products/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.product.findFirst({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!existing) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
    }
    await prisma.product.update({
      where: { id: existing.id },
      data: { deletedAt: new Date(), isActive: false, isVisible: false },
    });
    await logAdminAction({
      req,
      action: 'PRODUCT_ARCHIVED',
      entityType: 'Product',
      entityId: existing.id,
      details: { name: existing.name },
    });
    await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);
    res.json({ success: true, message: 'Product archived.' });
  })
);

router.post(
  '/products/:id/images',
  productImageUpload.single('image'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError(400, 'Image file is required.', 'MISSING_FILE');
    }
    const product = await prisma.product.findFirst({
      where: { id: req.params.id, deletedAt: null },
    });
    if (!product) {
      throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
    }
    const url = `${env.backendUrl}/uploads/products/${req.file.filename}`;
    const image = await prisma.productImage.create({
      data: {
        productId: product.id,
        url,
        altText: req.body?.altText || product.name,
        isPrimary: req.body?.isPrimary === 'true',
      },
    });
    await invalidateCatalogCaches();
    res.status(201).json({ success: true, image });
  })
);

// ============================================================
// ORDERS MANAGEMENT
// ============================================================

router.get(
  '/orders',
  asyncHandler(async (req, res) => {
    const {
      search = '',
      status,
      paymentStatus,
      page = 1,
      limit = 20,
    } = req.query;
    const pageNum = Math.max(1, Number(page) || 1);
    const limitNum = Math.min(100, Math.max(1, Number(limit) || 20));

    const where = {};
    if (status && status !== 'ALL') where.status = status;
    if (paymentStatus && paymentStatus !== 'ALL') where.paymentStatus = paymentStatus;
    if (String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { orderNumber: { contains: q, mode: 'insensitive' } },
        { user: { name: { contains: q, mode: 'insensitive' } } },
        { user: { email: { contains: q, mode: 'insensitive' } } },
      ];
    }

    const [total, orders] = await Promise.all([
      prisma.order.count({ where }),
      prisma.order.findMany({
        where,
        include: {
          user: { select: { id: true, name: true, email: true, phone: true } },
          items: true,
          payments: { orderBy: { createdAt: 'desc' }, take: 1 },
          shipments: { orderBy: { createdAt: 'desc' }, take: 1 },
          refunds: { orderBy: { createdAt: 'desc' } },
        },
        orderBy: { createdAt: 'desc' },
        skip: (pageNum - 1) * limitNum,
        take: limitNum,
      }),
    ]);

    res.json({
      success: true,
      orders,
      pagination: {
        page: pageNum,
        limit: limitNum,
        total,
        totalPages: Math.max(1, Math.ceil(total / limitNum)),
      },
    });
  })
);

router.get(
  '/orders/:id',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true } },
        items: true,
        payments: { orderBy: { createdAt: 'desc' } },
        refunds: { orderBy: { createdAt: 'desc' } },
        shipments: { orderBy: { createdAt: 'desc' } },
        statusHistory: {
          orderBy: { createdAt: 'asc' },
          include: { changedBy: { select: { name: true, role: true } } },
        },
      },
    });
    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    }
    res.json({ success: true, order });
  })
);

router.patch(
  '/orders/:id',
  validateBody(adminOrderUpdateSchema),
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({
      where: { id: req.params.id },
      include: { shipments: { orderBy: { createdAt: 'desc' }, take: 1 } },
    });
    if (!order) {
      throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
    }

    const { status, note, trackingNumber, carrier, trackingUrl, estimatedDelivery } = req.body;

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.order.update({
        where: { id: order.id },
        data: {
          ...(status ? { status } : {}),
          ...(estimatedDelivery !== undefined ? { estimatedDelivery } : {}),
          ...(status === 'CANCELLED' ? { cancelledAt: new Date(), cancellationReason: note || 'Cancelled by admin' } : {}),
        },
      });

      if (status && status !== order.status) {
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            fromStatus: order.status,
            toStatus: status,
            note: note || `Status updated to ${status} by admin.`,
            changedById: req.user.id,
          },
        });
        if (status === 'CANCELLED') {
          await restoreOrderInventory(tx, order, {
            actorId: req.user.id,
            reason: `Order ${order.orderNumber} cancelled by admin`,
          });
        }
      }

      if (trackingNumber || carrier || status === 'SHIPPED' || status === 'DELIVERED') {
        const existingShipment = order.shipments[0];
        const shipStatus =
          status === 'DELIVERED'
            ? 'DELIVERED'
            : status === 'SHIPPED'
              ? 'IN_TRANSIT'
              : existingShipment?.status || 'LABEL_CREATED';

        if (existingShipment) {
          await tx.shipment.update({
            where: { id: existingShipment.id },
            data: {
              ...(trackingNumber !== undefined ? { trackingNumber } : {}),
              ...(carrier !== undefined ? { carrier } : {}),
              ...(trackingUrl !== undefined ? { trackingUrl: trackingUrl || null } : {}),
              status: shipStatus,
              ...(status === 'SHIPPED' && !existingShipment.shippedAt ? { shippedAt: new Date() } : {}),
              ...(status === 'DELIVERED' ? { deliveredAt: new Date() } : {}),
            },
          });
        } else {
          await tx.shipment.create({
            data: {
              orderId: order.id,
              trackingNumber: trackingNumber || null,
              carrier: carrier || null,
              trackingUrl: trackingUrl || null,
              status: shipStatus,
              shippedAt: status === 'SHIPPED' ? new Date() : null,
              deliveredAt: status === 'DELIVERED' ? new Date() : null,
            },
          });
        }
      }

      return tx.order.findUnique({
        where: { id: next.id },
        include: {
          items: true,
          payments: true,
          shipments: true,
          statusHistory: { orderBy: { createdAt: 'asc' } },
        },
      });
    });

    await logAdminAction({
      req,
      action: 'ORDER_UPDATED',
      entityType: 'Order',
      entityId: order.id,
      details: req.body,
    });
    await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);

    res.json({ success: true, order: updated });
  })
);

// ============================================================
// CUSTOMERS MANAGEMENT
// ============================================================

router.get(
  '/customers',
  asyncHandler(async (req, res) => {
    const { search = '', status } = req.query;
    const where = { role: 'CUSTOMER', deletedAt: null };
    if (status === 'active') where.isActive = true;
    if (status === 'disabled') where.isActive = false;
    if (String(search).trim()) {
      const q = String(search).trim();
      where.OR = [
        { name: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
      ];
    }

    const users = await prisma.user.findMany({
      where,
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        isActive: true,
        isDemo: true,
        createdAt: true,
        lastLoginAt: true,
        addresses: true,
        orders: {
          select: {
            id: true,
            orderNumber: true,
            totalPaise: true,
            status: true,
            paymentStatus: true,
            createdAt: true,
          },
          orderBy: { createdAt: 'desc' },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const customers = users.map((u) => {
      const paidOrders = u.orders.filter((o) =>
        ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.paymentStatus)
      );
      return {
        ...u,
        totalOrders: u.orders.length,
        totalSpendingPaise: paidOrders.reduce((s, o) => s + o.totalPaise, 0),
      };
    });

    res.json({ success: true, customers });
  })
);

router.patch(
  '/customers/:id/status',
  asyncHandler(async (req, res) => {
    const { isActive } = req.body;
    if (typeof isActive !== 'boolean') {
      throw new AppError(400, 'isActive boolean is required.', 'VALIDATION_ERROR');
    }
    const customer = await prisma.user.update({
      where: { id: req.params.id },
      data: { isActive },
      select: { id: true, name: true, email: true, isActive: true },
    });
    await logAdminAction({
      req,
      action: isActive ? 'CUSTOMER_ENABLED' : 'CUSTOMER_DISABLED',
      entityType: 'User',
      entityId: customer.id,
    });
    res.json({ success: true, customer });
  })
);

// ============================================================
// REFUNDS MANAGEMENT
// ============================================================

router.get(
  '/refunds',
  asyncHandler(async (req, res) => {
    const status = req.query.status;
    const where = status && status !== 'ALL' ? { status } : {};
    const refunds = await prisma.refund.findMany({
      where,
      include: {
        order: { select: { id: true, orderNumber: true, totalPaise: true, status: true, paymentStatus: true } },
        payment: { select: { id: true, gateway: true, razorpayPaymentId: true, amountPaise: true, refundedPaise: true, status: true } },
        user: { select: { id: true, name: true, email: true } },
        processedBy: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, refunds });
  })
);

router.post(
  '/refunds/:id/process',
  validateBody(adminRefundProcessSchema),
  asyncHandler(async (req, res) => {
    const refund = await processAdminRefund({
      req,
      refundId: req.params.id,
      ...req.body,
    });
    res.json({ success: true, refund });
  })
);

// ============================================================
// OFFERS / COUPONS CRUD
// ============================================================

router.get(
  '/offers',
  asyncHandler(async (_req, res) => {
    const coupons = await prisma.coupon.findMany({
      include: {
        applicableProducts: { select: { id: true, name: true } },
        applicableCategories: { select: { id: true, name: true } },
        _count: { select: { usages: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, offers: coupons });
  })
);

router.post(
  '/offers',
  validateBody(adminCouponSchema),
  asyncHandler(async (req, res) => {
    const { productIds, categoryIds, startsAt, expiresAt, ...data } = req.body;
    const offer = await prisma.coupon.create({
      data: {
        ...data,
        startsAt: startsAt ? new Date(startsAt) : null,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        applicableProducts: productIds.length
          ? { connect: productIds.map((id) => ({ id })) }
          : undefined,
        applicableCategories: categoryIds.length
          ? { connect: categoryIds.map((id) => ({ id })) }
          : undefined,
      },
    });
    await logAdminAction({
      req,
      action: 'COUPON_CREATED',
      entityType: 'Coupon',
      entityId: offer.id,
      details: { code: offer.code },
    });
    res.status(201).json({ success: true, offer });
  })
);

router.patch(
  '/offers/:id',
  validateBody(adminCouponSchema.partial()),
  asyncHandler(async (req, res) => {
    const { productIds, categoryIds, startsAt, expiresAt, ...data } = req.body;
    const offer = await prisma.coupon.update({
      where: { id: req.params.id },
      data: {
        ...data,
        ...(startsAt !== undefined ? { startsAt: startsAt ? new Date(startsAt) : null } : {}),
        ...(expiresAt !== undefined ? { expiresAt: expiresAt ? new Date(expiresAt) : null } : {}),
        ...(productIds !== undefined
          ? { applicableProducts: { set: productIds.map((id) => ({ id })) } }
          : {}),
        ...(categoryIds !== undefined
          ? { applicableCategories: { set: categoryIds.map((id) => ({ id })) } }
          : {}),
      },
    });
    await logAdminAction({
      req,
      action: 'COUPON_UPDATED',
      entityType: 'Coupon',
      entityId: offer.id,
      details: { code: offer.code },
    });
    res.json({ success: true, offer });
  })
);

router.delete(
  '/offers/:id',
  asyncHandler(async (req, res) => {
    await prisma.coupon.delete({ where: { id: req.params.id } });
    await logAdminAction({
      req,
      action: 'COUPON_DELETED',
      entityType: 'Coupon',
      entityId: req.params.id,
    });
    res.json({ success: true });
  })
);

// ============================================================
// INVENTORY MANAGEMENT
// ============================================================

router.get(
  '/inventory',
  asyncHandler(async (_req, res) => {
    const inventories = await prisma.inventory.findMany({
      include: {
        product: {
          include: { category: true },
        },
        transactions: {
          orderBy: { createdAt: 'desc' },
          take: 15,
          include: { createdBy: { select: { name: true, role: true } } },
        },
      },
      orderBy: { updatedAt: 'desc' },
    });
    res.json({ success: true, inventory: inventories });
  })
);

router.patch(
  '/inventory/:productId',
  validateBody(adminInventoryUpdateSchema),
  asyncHandler(async (req, res) => {
    const { stockQuantity, lowStockThreshold, type, note } = req.body;
    const inv = await prisma.inventory.findUnique({ where: { productId: req.params.productId } });
    if (!inv) {
      throw new AppError(404, 'Inventory record not found.', 'INVENTORY_NOT_FOUND');
    }

    const updated = await prisma.$transaction(async (tx) => {
      const next = await tx.inventory.update({
        where: { id: inv.id },
        data: {
          stockQuantity,
          ...(lowStockThreshold !== undefined ? { lowStockThreshold } : {}),
        },
      });
      await tx.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type,
          quantityChange: stockQuantity - inv.stockQuantity,
          previousStock: inv.stockQuantity,
          newStock: stockQuantity,
          referenceType: 'MANUAL',
          note: note || 'Stock adjusted in Admin Inventory',
          createdById: req.user.id,
        },
      });
      return next;
    });

    await logAdminAction({
      req,
      action: 'INVENTORY_ADJUSTED',
      entityType: 'Inventory',
      entityId: inv.id,
      details: { previous: inv.stockQuantity, next: stockQuantity, note },
    });
    await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);

    res.json({ success: true, inventory: updated });
  })
);

// ============================================================
// SETTINGS, ADMIN PROFILE & AUDIT LOGS
// ============================================================

router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const settings = await getStoreSettings();
    res.json({
      success: true,
      settings,
      integrations: {
        razorpayConfigured: env.isRazorpayConfigured,
        razorpayMode: env.razorpayKeyId.startsWith('rzp_test_')
          ? 'TEST'
          : env.razorpayKeyId.startsWith('rzp_live_')
            ? 'LIVE'
            : 'NOT_CONFIGURED',
        webhookConfigured: env.isWebhookConfigured,
        redisConfigured: Boolean(env.redisUrl),
      },
    });
  })
);

router.patch(
  '/settings',
  validateBody(adminSettingsSchema),
  asyncHandler(async (req, res) => {
    const settings = await updateStoreSettings(req.body);
    await logAdminAction({
      req,
      action: 'SETTINGS_UPDATED',
      entityType: 'StoreSetting',
      entityId: 'default',
    });
    res.json({ success: true, settings });
  })
);

router.post(
  '/change-password',
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const admin = await prisma.user.findUnique({ where: { id: req.user.id } });
    const valid = await verifyPassword(req.body.currentPassword, admin.passwordHash);
    if (!valid) {
      throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
    }
    const passwordHash = await hashPassword(req.body.newPassword);
    await prisma.user.update({ where: { id: admin.id }, data: { passwordHash } });
    await logAdminAction({ req, action: 'ADMIN_PASSWORD_CHANGED', entityType: 'User', entityId: admin.id });
    res.json({ success: true, message: 'Admin password updated.' });
  })
);

router.get(
  '/audit-logs',
  asyncHandler(async (_req, res) => {
    const logs = await prisma.adminAuditLog.findMany({
      include: { admin: { select: { name: true, email: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    res.json({ success: true, logs });
  })
);

export default router;
