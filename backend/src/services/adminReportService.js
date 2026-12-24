import { prisma } from '../config/prisma.js';
import { cacheGet, cacheSet } from '../config/redis.js';
import { paiseToRupees } from '../utils/pricing.js';

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function resolveDateRange({ range = '30d', from, to } = {}) {
  const now = new Date();
  let startDate = new Date(now);
  let endDate = new Date(now);
  endDate.setHours(23, 59, 59, 999);

  if (range === 'custom' && from && to) {
    startDate = new Date(from);
    startDate.setHours(0, 0, 0, 0);
    endDate = new Date(to);
    endDate.setHours(23, 59, 59, 999);
  } else if (range === 'today') {
    startDate.setHours(0, 0, 0, 0);
  } else if (range === '7d') {
    startDate.setDate(now.getDate() - 6);
    startDate.setHours(0, 0, 0, 0);
  } else if (range === 'month') {
    startDate = new Date(now.getFullYear(), now.getMonth(), 1, 0, 0, 0, 0);
  } else if (range === 'quarter') {
    const qStartMonth = Math.floor(now.getMonth() / 3) * 3;
    startDate = new Date(now.getFullYear(), qStartMonth, 1, 0, 0, 0, 0);
  } else if (range === 'year') {
    startDate = new Date(now.getFullYear(), 0, 1, 0, 0, 0, 0);
  } else if (range === 'all') {
    startDate = new Date(2020, 0, 1, 0, 0, 0, 0);
  } else {
    // default 30d
    startDate.setDate(now.getDate() - 29);
    startDate.setHours(0, 0, 0, 0);
  }

  return { startDate, endDate };
}

/**
 * Financial metric definitions (preventing double-counting):
 * - Gross Sales: Sum of `subtotalPaise` on PAID/PARTIALLY_REFUNDED/REFUNDED orders.
 * - Discounts: Sum of `discountPaise` on those orders.
 * - Net Sales: Gross Sales - Discounts - Refunds Completed.
 * - Tax Collected: Sum of `taxPaise`.
 * - Shipping Revenue: Sum of `shippingPaise`.
 * - Net Revenue: Total Collected (`totalPaise`) - Completed Refunds (`refundedPaise`).
 */
export async function getDashboardAnalytics(query = {}) {
  const { range = '30d', from, to, includeDemo = 'true' } = query;
  const cacheKey = `admin:dashboard:${range}:${from || ''}:${to || ''}:${includeDemo}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const { startDate, endDate } = resolveDateRange({ range, from, to });
  const demoFilter = includeDemo === 'false' ? { isDemo: false } : {};

  const orderWhere = {
    ...demoFilter,
    createdAt: { gte: startDate, lte: endDate },
  };

  const [orders, totalCustomers, totalProducts, pendingOrdersCount, refundsInRange, allProducts] =
    await Promise.all([
      prisma.order.findMany({
        where: orderWhere,
        include: {
          items: { include: { product: { include: { category: true } } } },
        },
        orderBy: { createdAt: 'asc' },
      }),
      prisma.user.count({ where: { role: 'CUSTOMER', deletedAt: null } }),
      prisma.product.count({ where: { deletedAt: null } }),
      prisma.order.count({
        where: { ...demoFilter, status: { in: ['PENDING', 'CONFIRMED', 'PROCESSING'] } },
      }),
      prisma.refund.findMany({
        where: {
          status: 'COMPLETED',
          createdAt: { gte: startDate, lte: endDate },
        },
      }),
      prisma.product.findMany({
        where: { deletedAt: null },
        include: { inventory: true, category: true },
      }),
    ]);

  const paidOrders = orders.filter((o) =>
    ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(o.paymentStatus)
  );

  const grossSalesPaise = paidOrders.reduce((s, o) => s + o.subtotalPaise, 0);
  const discountsPaise = paidOrders.reduce((s, o) => s + o.discountPaise, 0);
  const taxCollectedPaise = paidOrders.reduce((s, o) => s + o.taxPaise, 0);
  const shippingRevenuePaise = paidOrders.reduce((s, o) => s + o.shippingPaise, 0);
  const totalCollectedPaise = paidOrders.reduce((s, o) => s + o.totalPaise, 0);
  const refundAmountPaise = refundsInRange.reduce((s, r) => s + r.amountPaise, 0);
  const netSalesPaise = Math.max(0, grossSalesPaise - discountsPaise - refundAmountPaise);
  const netRevenuePaise = Math.max(0, totalCollectedPaise - refundAmountPaise);
  const avgOrderValuePaise = paidOrders.length > 0 ? Math.round(totalCollectedPaise / paidOrders.length) : 0;
  const conversionRate =
    orders.length > 0 ? Number(((paidOrders.length / orders.length) * 100).toFixed(1)) : 0;

  // Daily series
  const dailyMap = new Map();
  for (const order of orders) {
    const key = order.createdAt.toISOString().slice(0, 10);
    const entry = dailyMap.get(key) || { date: key, revenue: 0, orders: 0 };
    entry.orders += 1;
    if (['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'].includes(order.paymentStatus)) {
      entry.revenue += paiseToRupees(order.totalPaise);
    }
    dailyMap.set(key, entry);
  }

  // Monthly series for current year context
  const monthlyMap = new Map();
  for (const order of paidOrders) {
    const d = order.createdAt;
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
    const entry = monthlyMap.get(key) || {
      month: `${MONTH_NAMES[d.getMonth()]} ${d.getFullYear()}`,
      revenue: 0,
      orders: 0,
    };
    entry.revenue += paiseToRupees(order.totalPaise);
    entry.orders += 1;
    monthlyMap.set(key, entry);
  }

  // Sales by product & category
  const productMap = new Map();
  const categoryMap = new Map();
  for (const order of paidOrders) {
    for (const item of order.items) {
      const pEntry = productMap.get(item.productId) || {
        name: item.productName,
        units: 0,
        revenue: 0,
      };
      pEntry.units += item.quantity;
      pEntry.revenue += paiseToRupees(item.totalPaise);
      productMap.set(item.productId, pEntry);

      const catName = item.product?.category?.name || 'Uncategorized';
      const cEntry = categoryMap.get(catName) || { name: catName, units: 0, revenue: 0 };
      cEntry.units += item.quantity;
      cEntry.revenue += paiseToRupees(item.totalPaise);
      categoryMap.set(catName, cEntry);
    }
  }

  // Status distributions
  const paymentDist = new Map();
  const orderDist = new Map();
  for (const order of orders) {
    paymentDist.set(order.paymentStatus, (paymentDist.get(order.paymentStatus) || 0) + 1);
    orderDist.set(order.status, (orderDist.get(order.status) || 0) + 1);
  }

  const lowStockProducts = allProducts
    .filter((p) => p.inventory && p.inventory.stockQuantity <= p.inventory.lowStockThreshold)
    .map((p) => ({
      id: p.id,
      name: p.name,
      stockQuantity: p.inventory.stockQuantity,
      lowStockThreshold: p.inventory.lowStockThreshold,
    }));

  const demoOrderCount = orders.filter((o) => o.isDemo).length;

  const result = {
    range,
    startDate,
    endDate,
    demoOrderCount,
    kpis: {
      totalRevenuePaise: netRevenuePaise,
      grossSalesPaise,
      netSalesPaise,
      discountsPaise,
      taxCollectedPaise,
      shippingRevenuePaise,
      refundAmountPaise,
      totalOrders: orders.length,
      paidOrders: paidOrders.length,
      totalCustomers,
      totalProducts,
      averageOrderValuePaise: avgOrderValuePaise,
      pendingOrders: pendingOrdersCount,
      conversionRate,
    },
    charts: {
      dailySales: Array.from(dailyMap.values()).sort((a, b) => a.date.localeCompare(b.date)),
      monthlySales: Array.from(monthlyMap.values()),
      salesByProduct: Array.from(productMap.values()).sort((a, b) => b.revenue - a.revenue),
      salesByCategory: Array.from(categoryMap.values()).sort((a, b) => b.revenue - a.revenue),
      paymentStatusDistribution: Array.from(paymentDist.entries()).map(([status, count]) => ({
        status,
        count,
      })),
      orderStatusDistribution: Array.from(orderDist.entries()).map(([status, count]) => ({
        status,
        count,
      })),
    },
    lowStockProducts,
  };

  await cacheSet(cacheKey, result, 60);
  return result;
}

export async function getYearlySales(yearParam) {
  const year = Number(yearParam) || new Date().getFullYear();
  const cacheKey = `admin:yearly:${year}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const start = new Date(year, 0, 1, 0, 0, 0, 0);
  const end = new Date(year, 11, 31, 23, 59, 59, 999);
  const prevStart = new Date(year - 1, 0, 1, 0, 0, 0, 0);
  const prevEnd = new Date(year - 1, 11, 31, 23, 59, 59, 999);

  const [orders, prevOrders, refunds] = await Promise.all([
    prisma.order.findMany({
      where: {
        createdAt: { gte: start, lte: end },
        paymentStatus: { in: ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'] },
      },
    }),
    prisma.order.findMany({
      where: {
        createdAt: { gte: prevStart, lte: prevEnd },
        paymentStatus: { in: ['PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'] },
      },
      select: { totalPaise: true },
    }),
    prisma.refund.findMany({
      where: { status: 'COMPLETED', createdAt: { gte: start, lte: end } },
    }),
  ]);

  const months = MONTH_NAMES.map((label, idx) => ({
    monthIndex: idx + 1,
    month: label,
    orders: 0,
    grossSalesPaise: 0,
    discountsPaise: 0,
    taxPaise: 0,
    shippingPaise: 0,
    refundsPaise: 0,
    netRevenuePaise: 0,
  }));

  for (const o of orders) {
    const m = months[o.createdAt.getMonth()];
    m.orders += 1;
    m.grossSalesPaise += o.subtotalPaise;
    m.discountsPaise += o.discountPaise;
    m.taxPaise += o.taxPaise;
    m.shippingPaise += o.shippingPaise;
    m.netRevenuePaise += o.totalPaise;
  }
  for (const r of refunds) {
    const m = months[r.createdAt.getMonth()];
    m.refundsPaise += r.amountPaise;
    m.netRevenuePaise = Math.max(0, m.netRevenuePaise - r.amountPaise);
  }

  const totalYearPaise = months.reduce((s, m) => s + m.netRevenuePaise, 0);
  const prevYearPaise = prevOrders.reduce((s, o) => s + o.totalPaise, 0);
  const growthPercent =
    prevYearPaise > 0
      ? Number((((totalYearPaise - prevYearPaise) / prevYearPaise) * 100).toFixed(1))
      : null;

  const result = {
    year,
    totalYearPaise,
    prevYearPaise,
    growthPercent,
    totalOrders: orders.length,
    totalRefundsPaise: refunds.reduce((s, r) => s + r.amountPaise, 0),
    monthly: months.map((m) => ({
      ...m,
      grossSales: paiseToRupees(m.grossSalesPaise),
      netRevenue: paiseToRupees(m.netRevenuePaise),
      refunds: paiseToRupees(m.refundsPaise),
    })),
  };

  await cacheSet(cacheKey, result, 120);
  return result;
}
