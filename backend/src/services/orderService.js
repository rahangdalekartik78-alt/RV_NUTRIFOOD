import { prisma } from '../config/prisma.js';
import {
  cacheDel,
  cacheSet,
  invalidateCatalogCaches,
  invalidateDashboardCaches,
} from '../config/redis.js';
import { AppError } from '../utils/errors.js';
import { generateOrderNumber } from '../utils/crypto.js';
import { calculateOrderTotals } from '../utils/pricing.js';
import { getStoreSettings } from './settingsService.js';
import { validateCouponForItems } from './cartService.js';

/**
 * Creates a pending order inside an atomic Prisma transaction.
 * Reserves inventory safely using conditional checks to prevent overselling under concurrency.
 */
export async function createCheckoutOrder({
  userId,
  shippingAddress,
  billingAddress,
  sameAsShipping = true,
  couponCode,
  customerNote,
  idempotencyKey,
  saveAddress = false,
}) {
  // Prevent duplicate orders for retries with the same idempotency key
  if (idempotencyKey) {
    const existing = await prisma.order.findUnique({
      where: { idempotencyKey },
      include: { items: true, payments: true },
    });
    if (existing) {
      if (existing.userId !== userId) {
        throw new AppError(409, 'Conflicting idempotency key.', 'IDEMPOTENCY_CONFLICT');
      }
      return { order: existing, reused: true };
    }
  }

  const settings = await getStoreSettings();
  const finalBilling = sameAsShipping ? shippingAddress : billingAddress || shippingAddress;

  const order = await prisma.$transaction(async (tx) => {
    const cart = await tx.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: {
              include: {
                inventory: true,
                images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }], take: 1 },
              },
            },
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError(400, 'Your cart is empty.', 'EMPTY_CART');
    }

    const lineItems = [];
    for (const ci of cart.items) {
      const p = ci.product;
      if (!p || p.deletedAt || !p.isActive) {
        throw new AppError(
          400,
          'One of the products in your cart is no longer available.',
          'PRODUCT_UNAVAILABLE'
        );
      }

      if (p.inventory?.trackInventory) {
        // Atomic stock deduction guard to prevent overselling during concurrent checkouts
        const updated = await tx.$executeRaw`
          UPDATE "Inventory"
          SET "stockQuantity" = "stockQuantity" - ${ci.quantity},
              "updatedAt" = NOW()
          WHERE "productId" = ${p.id}
            AND ("stockQuantity" - "reservedQuantity") >= ${ci.quantity}
        `;
        if (updated === 0) {
          throw new AppError(
            409,
            `Insufficient stock for ${p.name}. Please adjust quantity and try again.`,
            'OUT_OF_STOCK'
          );
        }

        const latestInv = await tx.inventory.findUnique({ where: { productId: p.id } });
        await tx.inventoryTransaction.create({
          data: {
            inventoryId: latestInv.id,
            type: 'ORDER_RESERVED',
            quantityChange: -ci.quantity,
            previousStock: latestInv.stockQuantity + ci.quantity,
            newStock: latestInv.stockQuantity,
            referenceType: 'ORDER_CHECKOUT',
            note: `Stock deducted for checkout by user ${userId}`,
            createdById: userId,
          },
        });
      }

      lineItems.push({
        productId: p.id,
        categoryId: p.categoryId,
        productName: p.name,
        productSku: p.sku,
        productSlug: p.slug,
        productImage: p.images?.[0]?.url || p.assetKey || null,
        unitPricePaise: p.pricePaise,
        compareAtPaise: p.compareAtPricePaise,
        quantity: ci.quantity,
        totalPaise: p.pricePaise * ci.quantity,
      });
    }

    // Re-validate coupon strictly on the backend
    const requestedCoupon = (couponCode ?? cart.couponCode ?? '').trim().toUpperCase() || null;
    let couponId = null;
    let appliedCouponCode = null;
    let discountPaise = 0;

    if (requestedCoupon) {
      const couponEval = await validateCouponForItems({
        code: requestedCoupon,
        items: lineItems,
        userId,
      });
      if (!couponEval.valid) {
        throw new AppError(400, couponEval.reason || 'Coupon is invalid.', 'INVALID_COUPON');
      }
      couponId = couponEval.coupon.id;
      appliedCouponCode = couponEval.coupon.code;
      discountPaise = couponEval.discountPaise;
    }

    const totals = calculateOrderTotals({
      items: lineItems,
      discountPaise,
      settings,
    });

    if (totals.totalPaise < 100) {
      throw new AppError(
        400,
        'Order payable total must be at least ₹1 for online payment.',
        'INVALID_ORDER_TOTAL'
      );
    }

    const createdOrder = await tx.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId,
        idempotencyKey: idempotencyKey || null,
        status: 'PENDING',
        paymentStatus: 'PENDING',
        currency: 'INR',
        subtotalPaise: totals.subtotalPaise,
        discountPaise: totals.discountPaise,
        taxPaise: totals.taxPaise,
        taxRatePercent: totals.taxRatePercent,
        shippingPaise: totals.shippingPaise,
        totalPaise: totals.totalPaise,
        couponCode: appliedCouponCode,
        couponId,
        shippingAddressJson: shippingAddress,
        billingAddressJson: finalBilling,
        customerNote: customerNote || null,
        estimatedDelivery: settings.estimatedDeliveryText,
        items: {
          create: lineItems.map(({ categoryId: _c, ...rest }) => rest),
        },
        statusHistory: {
          create: {
            toStatus: 'PENDING',
            note: 'Order created and awaiting payment.',
            changedById: userId,
          },
        },
      },
      include: { items: true, payments: true, statusHistory: true },
    });

    if (couponId) {
      await tx.couponUsage.create({
        data: {
          couponId,
          userId,
          orderId: createdOrder.id,
          discountPaise,
        },
      });
      await tx.coupon.update({
        where: { id: couponId },
        data: { usageCount: { increment: 1 } },
      });
    }

    if (saveAddress) {
      const existingCount = await tx.address.count({ where: { userId } });
      await tx.address.create({
        data: {
          userId,
          label: shippingAddress.label || 'Home',
          fullName: shippingAddress.fullName,
          phone: shippingAddress.phone,
          email: shippingAddress.email || null,
          houseNo: shippingAddress.houseNo,
          street: shippingAddress.street,
          area: shippingAddress.area,
          city: shippingAddress.city,
          state: shippingAddress.state,
          pincode: shippingAddress.pincode,
          landmark: shippingAddress.landmark || null,
          isDefault: existingCount === 0,
        },
      });
    }

    return createdOrder;
  });

  // Store temporary checkout session in Redis (recoverable from Neon)
  await cacheSet(
    `checkout:order:${order.id}`,
    {
      orderId: order.id,
      orderNumber: order.orderNumber,
      userId,
      totalPaise: order.totalPaise,
      status: order.status,
    },
    1800
  );

  await Promise.all([
    invalidateCatalogCaches(),
    invalidateDashboardCaches(),
    cacheDel(`cart:user:${userId}`),
  ]);

  return { order, reused: false };
}

export async function restoreOrderInventory(tx, order, { actorId = null, reason = 'Order cancelled' }) {
  if (order.inventoryRestored) return;

  const items = await tx.orderItem.findMany({ where: { orderId: order.id } });
  for (const item of items) {
    const inv = await tx.inventory.findUnique({ where: { productId: item.productId } });
    if (inv && inv.trackInventory) {
      await tx.inventory.update({
        where: { id: inv.id },
        data: { stockQuantity: { increment: item.quantity } },
      });
      await tx.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type: 'ORDER_CANCELLED',
          quantityChange: item.quantity,
          previousStock: inv.stockQuantity,
          newStock: inv.stockQuantity + item.quantity,
          referenceType: 'ORDER',
          referenceId: order.id,
          note: reason,
          createdById: actorId,
        },
      });
    }
  }

  await tx.order.update({
    where: { id: order.id },
    data: { inventoryRestored: true },
  });
}

export async function listCustomerOrders(userId, { page = 1, limit = 15 } = {}) {
  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(50, Math.max(1, Number(limit) || 15));

  const [total, orders] = await Promise.all([
    prisma.order.count({ where: { userId } }),
    prisma.order.findMany({
      where: { userId },
      include: {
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

  return {
    orders,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };
}

export async function getCustomerOrderById(userId, orderIdOrNumber) {
  const order = await prisma.order.findFirst({
    where: {
      userId,
      OR: [{ id: orderIdOrNumber }, { orderNumber: orderIdOrNumber }],
    },
    include: {
      items: true,
      payments: { orderBy: { createdAt: 'desc' } },
      refunds: { orderBy: { createdAt: 'desc' } },
      shipments: { orderBy: { createdAt: 'desc' } },
      statusHistory: { orderBy: { createdAt: 'asc' } },
    },
  });

  if (!order) {
    throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  }
  return order;
}

export async function cancelCustomerOrder(userId, orderId, reason) {
  const order = await prisma.order.findFirst({
    where: { userId, id: orderId },
  });
  if (!order) {
    throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  }
  if (!['PENDING', 'CONFIRMED', 'PROCESSING'].includes(order.status)) {
    throw new AppError(
      400,
      `Orders in ${order.status} status cannot be cancelled directly. Please submit a return request instead.`,
      'ORDER_CANNOT_CANCEL'
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const next = await tx.order.update({
      where: { id: order.id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
      include: { items: true, statusHistory: true },
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId: order.id,
        fromStatus: order.status,
        toStatus: 'CANCELLED',
        note: `Customer cancelled: ${reason}`,
        changedById: userId,
      },
    });

    await restoreOrderInventory(tx, order, { actorId: userId, reason: `Order ${order.orderNumber} cancelled` });
    return next;
  });

  await Promise.all([invalidateCatalogCaches(), invalidateDashboardCaches()]);
  return updated;
}
