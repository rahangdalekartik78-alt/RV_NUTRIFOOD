import { prisma } from '../config/prisma.js';
import { cacheGet, cacheSet, invalidateCatalogCaches } from '../config/redis.js';
import { AppError } from '../utils/errors.js';
import { serializeProduct } from '../utils/pricing.js';

const PRODUCT_INCLUDE = {
  category: true,
  images: { orderBy: [{ isPrimary: 'desc' }, { sortOrder: 'asc' }] },
  inventory: true,
};

export async function listCategories() {
  const cacheKey = 'categories:public';
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const categories = await prisma.category.findMany({
    where: { isActive: true },
    orderBy: [{ sortOrder: 'asc' }, { name: 'asc' }],
    include: {
      _count: { select: { products: { where: { isActive: true, isVisible: true, deletedAt: null } } } },
    },
  });

  await cacheSet(cacheKey, categories, 300);
  return categories;
}

export async function listPublicProducts(query = {}) {
  const {
    category,
    search,
    minPrice,
    maxPrice,
    featured,
    bestseller,
    sort = 'featured',
    page = 1,
    limit = 24,
  } = query;

  const pageNum = Math.max(1, Number(page) || 1);
  const limitNum = Math.min(60, Math.max(1, Number(limit) || 24));
  const cacheKey = `products:list:${JSON.stringify({ category, search, minPrice, maxPrice, featured, bestseller, sort, pageNum, limitNum })}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const where = {
    isActive: true,
    isVisible: true,
    deletedAt: null,
  };

  if (category && category !== 'all') {
    if (category === 'featured') {
      where.isFeatured = true;
    } else if (category === 'bestseller') {
      where.isBestseller = true;
    } else {
      where.category = { slug: String(category).toLowerCase() };
    }
  }

  if (featured === 'true' || featured === true) {
    where.isFeatured = true;
  }
  if (bestseller === 'true' || bestseller === true) {
    where.isBestseller = true;
  }

  if (minPrice !== undefined && minPrice !== '') {
    where.pricePaise = { ...(where.pricePaise || {}), gte: Math.round(Number(minPrice) * 100) };
  }
  if (maxPrice !== undefined && maxPrice !== '') {
    where.pricePaise = { ...(where.pricePaise || {}), lte: Math.round(Number(maxPrice) * 100) };
  }

  if (search && String(search).trim()) {
    const term = String(search).trim();
    where.OR = [
      { name: { contains: term, mode: 'insensitive' } },
      { subtitle: { contains: term, mode: 'insensitive' } },
      { description: { contains: term, mode: 'insensitive' } },
      { sku: { contains: term, mode: 'insensitive' } },
      { flavour: { contains: term, mode: 'insensitive' } },
    ];
  }

  let orderBy = [{ isFeatured: 'desc' }, { createdAt: 'asc' }];
  if (sort === 'price_asc') orderBy = [{ pricePaise: 'asc' }];
  else if (sort === 'price_desc') orderBy = [{ pricePaise: 'desc' }];
  else if (sort === 'newest') orderBy = [{ createdAt: 'desc' }];
  else if (sort === 'name_asc') orderBy = [{ name: 'asc' }];

  const [total, items] = await Promise.all([
    prisma.product.count({ where }),
    prisma.product.findMany({
      where,
      include: PRODUCT_INCLUDE,
      orderBy,
      skip: (pageNum - 1) * limitNum,
      take: limitNum,
    }),
  ]);

  const result = {
    products: items.map(serializeProduct),
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages: Math.max(1, Math.ceil(total / limitNum)),
    },
  };

  await cacheSet(cacheKey, result, 120);
  return result;
}

export async function getPublicProductBySlug(slugOrId) {
  const cacheKey = `products:detail:${slugOrId}`;
  const cached = await cacheGet(cacheKey);
  if (cached) return cached;

  const product = await prisma.product.findFirst({
    where: {
      deletedAt: null,
      isActive: true,
      isVisible: true,
      OR: [{ slug: slugOrId }, { id: slugOrId }, { assetKey: slugOrId }],
    },
    include: {
      ...PRODUCT_INCLUDE,
      reviews: {
        where: { isPublished: true },
        orderBy: { createdAt: 'desc' },
        take: 25,
        include: {
          user: { select: { id: true, name: true } },
        },
      },
    },
  });

  if (!product) {
    throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
  }

  const relatedRaw = await prisma.product.findMany({
    where: {
      id: { not: product.id },
      isActive: true,
      isVisible: true,
      deletedAt: null,
    },
    include: PRODUCT_INCLUDE,
    take: 4,
  });

  const ratings = product.reviews.map((r) => r.rating);
  const averageRating = ratings.length
    ? Number((ratings.reduce((a, b) => a + b, 0) / ratings.length).toFixed(1))
    : 0;

  const result = {
    product: {
      ...serializeProduct(product),
      reviewStats: {
        count: ratings.length,
        averageRating,
      },
      reviews: product.reviews.map((r) => ({
        id: r.id,
        rating: r.rating,
        title: r.title,
        comment: r.comment,
        isVerified: r.isVerified,
        isDemo: r.isDemo,
        authorName: r.user?.name || 'Customer',
        createdAt: r.createdAt,
      })),
    },
    relatedProducts: relatedRaw.map(serializeProduct),
  };

  await cacheSet(cacheKey, result, 120);
  return result;
}

export async function addProductReview({ productId, userId, rating, title, comment }) {
  const product = await prisma.product.findFirst({
    where: { OR: [{ id: productId }, { slug: productId }], deletedAt: null },
  });
  if (!product) {
    throw new AppError(404, 'Product not found.', 'PRODUCT_NOT_FOUND');
  }

  const purchased = await prisma.orderItem.findFirst({
    where: {
      productId: product.id,
      order: { userId, paymentStatus: 'PAID' },
    },
  });

  const review = await prisma.review.upsert({
    where: {
      productId_userId: { productId: product.id, userId },
    },
    update: { rating, title, comment, isVerified: Boolean(purchased) },
    create: {
      productId: product.id,
      userId,
      rating,
      title,
      comment,
      isVerified: Boolean(purchased),
    },
    include: { user: { select: { name: true } } },
  });

  await invalidateCatalogCaches();
  return {
    id: review.id,
    rating: review.rating,
    title: review.title,
    comment: review.comment,
    isVerified: review.isVerified,
    authorName: review.user?.name || 'Customer',
    createdAt: review.createdAt,
  };
}
