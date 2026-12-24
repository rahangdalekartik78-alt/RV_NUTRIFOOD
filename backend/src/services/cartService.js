import { prisma } from '../config/prisma.js';
import { cacheDel, cacheGet, cacheSet } from '../config/redis.js';
import { AppError } from '../utils/errors.js';
import {
  calculateCouponDiscountPaise,
  calculateOrderTotals,
  serializeProduct,
} from '../utils/pricing.js';
import { getStoreSettings } from './settingsService.js';

function cartCacheKey(owner) {
  return owner.userId ? `cart:user:${owner.userId}` : `cart:session:${owner.sessionId}`;
}

export async function getOrCreateCart(owner) {
  if (owner.userId) {
    let cart = await prisma.cart.findUnique({ where: { userId: owner.userId } });
    if (!cart) {
      cart = await prisma.cart.create({ data: { userId: owner.userId } });
    }
    return cart;
  }
  if (!owner.sessionId) {
    throw new AppError(400, 'Cart session missing.', 'CART_SESSION_MISSING');
  }
  let cart = await prisma.cart.findUnique({ where: { sessionId: owner.sessionId } });
  if (!cart) {
    cart = await prisma.cart.create({ data: { sessionId: owner.sessionId } });
  }
  return cart;
}

export async function mergeGuestCartIntoUserCart(sessionId, userId) {
  if (!sessionId || !userId) return;
  const guestCart = await prisma.cart.findUnique({
    where: { sessionId },
    include: { items: true },
  });
  if (!guestCart || guestCart.items.length === 0) return;

  const userCart = await getOrCreateCart({ userId });

  await prisma.$transaction(async (tx) => {
    for (const item of guestCart.items) {
      const existing = await tx.cartItem.findUnique({
        where: { cartId_productId: { cartId: userCart.id, productId: item.productId } },
      });
      if (existing) {
        await tx.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.min(20, existing.quantity + item.quantity) },
        });
      } else {
        await tx.cartItem.create({
          data: {
            cartId: userCart.id,
            productId: item.productId,
            quantity: Math.min(20, item.quantity),
          },
        });
      }
    }
    if (guestCart.couponCode && !userCart.couponCode) {
      await tx.cart.update({
        where: { id: userCart.id },
        data: { couponCode: guestCart.couponCode },
      });
    }
    await tx.cart.delete({ where: { id: guestCart.id } });
  });

  await Promise.all([
    cacheDel(`cart:session:${sessionId}`),
    cacheDel(`cart:user:${userId}`),
  ]);
}

export async function validateCouponForItems({ code, items, userId }) {
  if (!code) return { valid: false, coupon: null, discountPaise: 0, reason: null };
  const normalized = String(code).trim().toUpperCase();

  const coupon = await prisma.coupon.findUnique({
    where: { code: normalized },
    include: {
      applicableProducts: { select: { id: true } },
      applicableCategories: { select: { id: true } },
    },
  });

  if (!coupon) {
    return { valid: false, coupon: null, discountPaise: 0, reason: 'Invalid coupon code.' };
  }

  if (userId && coupon.perCustomerLimit) {
    const usedByUser = await prisma.couponUsage.count({
      where: { couponId: coupon.id, userId },
    });
    if (usedByUser >= coupon.perCustomerLimit) {
      return {
        valid: false,
        coupon: null,
        discountPaise: 0,
        reason: `You have already reached the usage limit for ${coupon.code}.`,
      };
    }
  }

  const subtotalPaise = items.reduce((sum, i) => sum + i.unitPricePaise * i.quantity, 0);
  const productIds = new Set(coupon.applicableProducts.map((p) => p.id));
  const categoryIds = new Set(coupon.applicableCategories.map((c) => c.id));
  const hasScope = productIds.size > 0 || categoryIds.size > 0;

  const eligibleSubtotalPaise = items.reduce((sum, item) => {
    if (!hasScope) return sum + item.unitPricePaise * item.quantity;
    if (productIds.has(item.productId) || categoryIds.has(item.categoryId)) {
      return sum + item.unitPricePaise * item.quantity;
    }
    return sum;
  }, 0);

  const evalResult = calculateCouponDiscountPaise({
    coupon,
    subtotalPaise,
    eligibleSubtotalPaise,
  });

  return {
    valid: evalResult.valid,
    coupon: evalResult.valid ? coupon : null,
    discountPaise: evalResult.discountPaise,
    reason: evalResult.reason || null,
  };
}

export async function getCartSummary(owner, { skipCache = false } = {}) {
  const key = cartCacheKey(owner);
  if (!skipCache) {
    const cached = await cacheGet(key);
    if (cached) return cached;
  }

  const cart = await getOrCreateCart(owner);
  const [fullCart, settings] = await Promise.all([
    prisma.cart.findUnique({
      where: { id: cart.id },
      include: {
        items: {
          orderBy: { createdAt: 'asc' },
          include: {
            product: {
              include: {
                category: true,
                images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
                inventory: true,
              },
            },
          },
        },
      },
    }),
    getStoreSettings(),
  ]);

  const activeItems = [];
  for (const item of fullCart.items) {
    if (!item.product || item.product.deletedAt || !item.product.isActive) continue;
    const serialized = serializeProduct(item.product);
    activeItems.push({
      id: item.id,
      productId: item.product.id,
      categoryId: item.product.categoryId,
      slug: item.product.slug,
      sku: item.product.sku,
      name: item.product.name,
      subtitle: item.product.subtitle,
      assetKey: item.product.assetKey,
      images: item.product.images,
      unitPricePaise: item.product.pricePaise,
      compareAtPricePaise: item.product.compareAtPricePaise,
      isDemoPrice: item.product.isDemoPrice,
      quantity: item.quantity,
      lineTotalPaise: item.product.pricePaise * item.quantity,
      availableQuantity: serialized.inventory.availableQuantity,
      inStock: serialized.inventory.inStock,
      trackInventory: serialized.inventory.trackInventory,
    });
  }

  let couponResult = { valid: false, coupon: null, discountPaise: 0, reason: null };
  if (fullCart.couponCode && activeItems.length > 0) {
    couponResult = await validateCouponForItems({
      code: fullCart.couponCode,
      items: activeItems,
      userId: owner.userId || null,
    });
  }

  const totals = calculateOrderTotals({
    items: activeItems,
    discountPaise: couponResult.valid ? couponResult.discountPaise : 0,
    settings,
  });

  const summary = {
    id: fullCart.id,
    items: activeItems,
    itemCount: activeItems.reduce((sum, i) => sum + i.quantity, 0),
    coupon: couponResult.valid
      ? {
          code: couponResult.coupon.code,
          title: couponResult.coupon.title,
          discountType: couponResult.coupon.discountType,
          discountValue: couponResult.coupon.discountValue,
          discountPaise: couponResult.discountPaise,
          isDemo: couponResult.coupon.isDemo,
        }
      : null,
    couponCode: fullCart.couponCode,
    couponError: fullCart.couponCode && !couponResult.valid ? couponResult.reason : null,
    subtotalPaise: totals.subtotalPaise,
    discountPaise: totals.discountPaise,
    taxRatePercent: totals.taxRatePercent,
    taxPaise: totals.taxPaise,
    shippingPaise: totals.shippingPaise,
    freeShippingAbovePaise: settings.freeShippingAbovePaise,
    totalPaise: totals.totalPaise,
    currency: 'INR',
  };

  await cacheSet(key, summary, 120);
  return summary;
}

export async function addCartItem(owner, { productId, quantity }) {
  const cart = await getOrCreateCart(owner);
  const product = await prisma.product.findFirst({
    where: {
      deletedAt: null,
      isActive: true,
      OR: [{ id: productId }, { slug: productId }, { assetKey: productId }],
    },
    include: { inventory: true },
  });

  if (!product) {
    throw new AppError(404, 'Product not found or unavailable.', 'PRODUCT_NOT_FOUND');
  }

  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId: product.id } },
  });

  const nextQty = (existing?.quantity || 0) + quantity;
  if (nextQty > 20) {
    throw new AppError(400, 'Maximum 20 units per product in a single order.', 'MAX_QUANTITY_EXCEEDED');
  }

  if (product.inventory?.trackInventory) {
    const available = Math.max(
      0,
      product.inventory.stockQuantity - product.inventory.reservedQuantity
    );
    if (available <= 0) {
      throw new AppError(400, `${product.name} is currently out of stock.`, 'OUT_OF_STOCK');
    }
    if (nextQty > available) {
      throw new AppError(
        400,
        `Only ${available} unit(s) of ${product.name} available right now.`,
        'INSUFFICIENT_STOCK'
      );
    }
  }

  if (existing) {
    await prisma.cartItem.update({
      where: { id: existing.id },
      data: { quantity: nextQty },
    });
  } else {
    await prisma.cartItem.create({
      data: { cartId: cart.id, productId: product.id, quantity: nextQty },
    });
  }

  await cacheDel(cartCacheKey(owner));
  return getCartSummary(owner, { skipCache: true });
}

export async function updateCartItemQty(owner, itemId, quantity) {
  const cart = await getOrCreateCart(owner);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
    include: { product: { include: { inventory: true } } },
  });

  if (!item) {
    throw new AppError(404, 'Cart item not found.', 'CART_ITEM_NOT_FOUND');
  }

  if (quantity <= 0) {
    await prisma.cartItem.delete({ where: { id: item.id } });
  } else {
    if (item.product.inventory?.trackInventory) {
      const available = Math.max(
        0,
        item.product.inventory.stockQuantity - item.product.inventory.reservedQuantity
      );
      if (quantity > available) {
        throw new AppError(
          400,
          `Only ${available} unit(s) of ${item.product.name} currently in stock.`,
          'INSUFFICIENT_STOCK'
        );
      }
    }
    await prisma.cartItem.update({
      where: { id: item.id },
      data: { quantity },
    });
  }

  await cacheDel(cartCacheKey(owner));
  return getCartSummary(owner, { skipCache: true });
}

export async function removeCartItem(owner, itemId) {
  const cart = await getOrCreateCart(owner);
  const item = await prisma.cartItem.findFirst({
    where: { id: itemId, cartId: cart.id },
  });
  if (!item) {
    throw new AppError(404, 'Cart item not found.', 'CART_ITEM_NOT_FOUND');
  }
  await prisma.cartItem.delete({ where: { id: item.id } });
  await cacheDel(cartCacheKey(owner));
  return getCartSummary(owner, { skipCache: true });
}

export async function applyCouponToCart(owner, code) {
  const cart = await getOrCreateCart(owner);
  const current = await getCartSummary(owner, { skipCache: true });
  if (current.items.length === 0) {
    throw new AppError(400, 'Add items to your cart before applying a coupon.', 'EMPTY_CART');
  }

  const evalResult = await validateCouponForItems({
    code,
    items: current.items,
    userId: owner.userId || null,
  });

  if (!evalResult.valid) {
    throw new AppError(400, evalResult.reason || 'Coupon cannot be applied.', 'INVALID_COUPON');
  }

  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: evalResult.coupon.code },
  });

  await cacheDel(cartCacheKey(owner));
  return getCartSummary(owner, { skipCache: true });
}

export async function removeCouponFromCart(owner) {
  const cart = await getOrCreateCart(owner);
  await prisma.cart.update({
    where: { id: cart.id },
    data: { couponCode: null },
  });
  await cacheDel(cartCacheKey(owner));
  return getCartSummary(owner, { skipCache: true });
}

export async function clearCart(owner) {
  const cart = await getOrCreateCart(owner);
  await prisma.$transaction([
    prisma.cartItem.deleteMany({ where: { cartId: cart.id } }),
    prisma.cart.update({ where: { id: cart.id }, data: { couponCode: null } }),
  ]);
  await cacheDel(cartCacheKey(owner));
}
