/**
 * All monetary calculations happen in integer paise (INR * 100) to avoid floating-point errors.
 */

export function paiseToRupees(paise) {
  return Number((Number(paise || 0) / 100).toFixed(2));
}

export function rupeesToPaise(rupees) {
  return Math.round(Number(rupees || 0) * 100);
}

export function formatINR(paise) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: Number(paise || 0) % 100 === 0 ? 0 : 2,
  }).format(paiseToRupees(paise));
}

export function calculateCouponDiscountPaise({ coupon, subtotalPaise, eligibleSubtotalPaise }) {
  if (!coupon || !coupon.isActive) {
    return { valid: false, reason: 'Coupon is not active.', discountPaise: 0 };
  }

  const now = new Date();
  if (coupon.startsAt && new Date(coupon.startsAt) > now) {
    return { valid: false, reason: 'This coupon is not active yet.', discountPaise: 0 };
  }
  if (coupon.expiresAt && new Date(coupon.expiresAt) < now) {
    return { valid: false, reason: 'This coupon has expired.', discountPaise: 0 };
  }
  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit) {
    return { valid: false, reason: 'This coupon has reached its usage limit.', discountPaise: 0 };
  }
  if (subtotalPaise < coupon.minOrderPaise) {
    return {
      valid: false,
      reason: `Minimum order of ${formatINR(coupon.minOrderPaise)} required for ${coupon.code}.`,
      discountPaise: 0,
    };
  }
  if (eligibleSubtotalPaise <= 0) {
    return {
      valid: false,
      reason: `Coupon ${coupon.code} does not apply to the items in your cart.`,
      discountPaise: 0,
    };
  }

  let discountPaise = 0;
  if (coupon.discountType === 'PERCENTAGE') {
    discountPaise = Math.floor((eligibleSubtotalPaise * coupon.discountValue) / 100);
  } else {
    discountPaise = Math.min(coupon.discountValue, eligibleSubtotalPaise);
  }

  if (coupon.maxDiscountPaise !== null && coupon.maxDiscountPaise !== undefined) {
    discountPaise = Math.min(discountPaise, coupon.maxDiscountPaise);
  }

  discountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));
  return { valid: true, discountPaise };
}

export function calculateOrderTotals({
  items,
  discountPaise = 0,
  settings,
}) {
  const subtotalPaise = items.reduce((sum, item) => sum + item.unitPricePaise * item.quantity, 0);
  const clampedDiscountPaise = Math.max(0, Math.min(discountPaise, subtotalPaise));
  const taxablePaise = Math.max(0, subtotalPaise - clampedDiscountPaise);

  const taxRatePercent = Number(settings?.taxRatePercent || 0);
  const taxPaise = Math.round((taxablePaise * taxRatePercent) / 100);

  let shippingPaise = 0;
  if (subtotalPaise > 0) {
    const baseShipping = Number(settings?.shippingFeePaise || 0);
    const freeAbove = settings?.freeShippingAbovePaise;
    if (freeAbove !== null && freeAbove !== undefined && taxablePaise >= freeAbove) {
      shippingPaise = 0;
    } else {
      shippingPaise = baseShipping;
    }
  }

  const totalPaise = taxablePaise + taxPaise + shippingPaise;

  return {
    subtotalPaise,
    discountPaise: clampedDiscountPaise,
    taxablePaise,
    taxRatePercent,
    taxPaise,
    shippingPaise,
    totalPaise,
  };
}

export function csvEscape(value) {
  const str = String(value ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export function serializeProduct(product) {
  const stockQuantity = product.inventory?.stockQuantity ?? 0;
  const reservedQuantity = product.inventory?.reservedQuantity ?? 0;
  const availableQuantity = Math.max(0, stockQuantity - reservedQuantity);
  const lowStockThreshold = product.inventory?.lowStockThreshold ?? 10;
  const trackInventory = product.inventory?.trackInventory ?? true;
  const inStock = !trackInventory || availableQuantity > 0;
  const isLowStock = trackInventory && availableQuantity > 0 && availableQuantity <= lowStockThreshold;

  return {
    id: product.id,
    sku: product.sku,
    slug: product.slug,
    name: product.name,
    subtitle: product.subtitle,
    tagline: product.tagline,
    description: product.description,
    categoryId: product.categoryId,
    category: product.category
      ? {
          id: product.category.id,
          name: product.category.name,
          slug: product.category.slug,
        }
      : null,
    pricePaise: product.pricePaise,
    price: paiseToRupees(product.pricePaise),
    compareAtPricePaise: product.compareAtPricePaise,
    compareAtPrice: product.compareAtPricePaise ? paiseToRupees(product.compareAtPricePaise) : null,
    isPriceConfigured: product.isPriceConfigured,
    isDemoPrice: product.isDemoPrice,
    badge: product.badge,
    flavour: product.flavour,
    weight: product.weight,
    format: product.format,
    ingredients: Array.isArray(product.ingredients) ? product.ingredients : [],
    features: Array.isArray(product.features) ? product.features : [],
    specifications: Array.isArray(product.specifications) ? product.specifications : [],
    nutritionInfo: Array.isArray(product.nutritionInfo) ? product.nutritionInfo : [],
    usageDirections: product.usageDirections,
    faqs: Array.isArray(product.faqs) ? product.faqs : [],
    shippingNote: product.shippingNote,
    returnNote: product.returnNote,
    assetKey: product.assetKey,
    images: product.images || [],
    isFeatured: product.isFeatured,
    isBestseller: product.isBestseller,
    isActive: product.isActive,
    isVisible: product.isVisible,
    inventory: {
      stockQuantity,
      reservedQuantity,
      availableQuantity,
      lowStockThreshold,
      trackInventory,
      inStock,
      isLowStock,
    },
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
}
