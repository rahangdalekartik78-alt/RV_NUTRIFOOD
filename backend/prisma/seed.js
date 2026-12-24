import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('[seed] Seeding RV Nutrifoods database...');

  // 1. Store settings (configurable in /admin/settings)
  await prisma.storeSetting.upsert({
    where: { id: 'default' },
    update: {},
    create: {
      id: 'default',
      storeName: 'RV Nutrifoods',
      storeEmail: 'support@rvnutrifoods.example',
      storePhone: '',
      storeAddress: '',
      gstNumber: '',
      currency: 'INR',
      shippingFeePaise: 9900, // Demo default ₹99 (editable in Admin Settings)
      freeShippingAbovePaise: 149900, // Demo default ₹1,499
      taxRatePercent: 0, // Set official GST rate in Admin Settings before launch
      estimatedDeliveryText: '3–7 business days (placeholder — configure in Admin Settings)',
      returnWindowDays: 7,
    },
  });

  // 2. Categories
  const collagenCat = await prisma.category.upsert({
    where: { slug: 'collagen' },
    update: {},
    create: {
      name: 'Collagen',
      slug: 'collagen',
      description: 'Marine collagen powder supplements.',
      sortOrder: 1,
    },
  });

  const creatineCat = await prisma.category.upsert({
    where: { slug: 'creatine' },
    update: {},
    create: {
      name: 'Creatine',
      slug: 'creatine',
      description: 'Unflavoured creatine monohydrate supplements.',
      sortOrder: 2,
    },
  });

  // 3. Verified Existing Products (Prices marked isDemoPrice: true until confirmed in Admin)
  const collagenProduct = await prisma.product.upsert({
    where: { slug: 'rv-nutrifood-01' },
    update: {
      assetKey: 'rv-nutrifood-01',
    },
    create: {
      sku: 'RV-COL-250-ORG',
      slug: 'rv-nutrifood-01',
      name: 'Skin Radiance Collagen',
      subtitle: 'Orange flavour · 250 g',
      tagline: 'Orange-flavoured marine collagen powder · 250 g',
      description:
        'The formula lists marine collagen peptides, Vitamin C, Hyaluronic Acid, and Biotin.',
      categoryId: collagenCat.id,
      pricePaise: 149900, // DEMO placeholder ₹1,499 — update in /admin/products before live launch
      compareAtPricePaise: 179900,
      isPriceConfigured: true,
      isDemoPrice: true,
      badge: 'Flagship',
      flavour: 'Orange',
      weight: '250 g',
      format: 'Powder tub',
      ingredients: [
        'Marine Collagen Peptides',
        'Vitamin C',
        'Hyaluronic Acid',
        'Biotin',
      ],
      features: ['Orange flavour', 'Powder format', '250 g tub'],
      specifications: [
        { label: 'Brand', value: 'RV Nutrifoods' },
        { label: 'Category', value: 'Collagen powder supplement' },
        { label: 'Flavour', value: 'Orange' },
        { label: 'Packaging', value: '250 g tub' },
        { label: 'Format', value: 'Orange-flavoured collagen powder' },
      ],
      nutritionInfo: [
        {
          label: 'Nutrition Information',
          value: 'To be confirmed against the final product label.',
        },
      ],
      usageDirections: 'To be confirmed against the final product label.',
      faqs: [
        {
          question: 'What format is Skin Radiance Collagen?',
          answer: 'It is an orange-flavoured powder supplement in a 250 g tub.',
        },
        {
          question: 'Which ingredients are listed?',
          answer: 'Marine collagen peptides, Vitamin C, Hyaluronic Acid, and Biotin.',
        },
        {
          question: 'Where can I find the usage directions?',
          answer: 'Usage directions are pending confirmation against the final product label.',
        },
      ],
      shippingNote: 'Standard shipping details are configurable in Admin Settings.',
      returnNote: 'Return and refund eligibility rules are configurable in Admin Settings.',
      assetKey: 'rv-nutrifood-01',
      isFeatured: true,
      isBestseller: true,
      isActive: true,
      isVisible: true,
    },
  });

  const creatineProduct = await prisma.product.upsert({
    where: { slug: 'rv-creatine-monohydrate' },
    update: {
      assetKey: 'rv-creatine-monohydrate',
    },
    create: {
      sku: 'RV-CRE-250-UNF',
      slug: 'rv-creatine-monohydrate',
      name: 'Creatine Monohydrate',
      subtitle: 'Unflavoured · 250 g',
      tagline: 'Unflavoured creatine monohydrate · 250 g',
      description: 'Unflavoured creatine monohydrate powder in a 250 g pouch.',
      categoryId: creatineCat.id,
      pricePaise: 99900, // DEMO placeholder ₹999 — update in /admin/products before live launch
      compareAtPricePaise: 129900,
      isPriceConfigured: true,
      isDemoPrice: true,
      badge: 'New',
      flavour: 'Unflavoured',
      weight: '250 g',
      format: 'Powder pouch',
      ingredients: [],
      features: ['Unflavoured', 'Powder format', '250 g pouch'],
      specifications: [
        { label: 'Brand', value: 'RV Nutrifoods' },
        { label: 'Category', value: 'Creatine monohydrate' },
        { label: 'Format', value: 'Powder' },
        { label: 'Flavour', value: 'Unflavoured' },
        { label: 'Net Weight', value: '250 g' },
        { label: 'Packaging', value: '250 g pouch' },
      ],
      nutritionInfo: [
        {
          label: 'Nutrition Information',
          value: 'To be confirmed against the final product label.',
        },
      ],
      usageDirections: 'To be confirmed against the final product label.',
      faqs: [
        {
          question: 'What is the product format?',
          answer: 'Unflavoured creatine monohydrate powder in a 250 g pouch.',
        },
        {
          question: 'Where can I find the ingredient and usage information?',
          answer: 'These details are pending confirmation against the final product label.',
        },
      ],
      shippingNote: 'Standard shipping details are configurable in Admin Settings.',
      returnNote: 'Return and refund eligibility rules are configurable in Admin Settings.',
      assetKey: 'rv-creatine-monohydrate',
      isFeatured: true,
      isBestseller: false,
      isActive: true,
      isVisible: true,
    },
  });

  // 4. Inventory records
  for (const [product, initialQty] of [
    [collagenProduct, 60],
    [creatineProduct, 45],
  ]) {
    const inv = await prisma.inventory.upsert({
      where: { productId: product.id },
      update: {},
      create: {
        productId: product.id,
        stockQuantity: initialQty,
        reservedQuantity: 0,
        lowStockThreshold: 10,
        trackInventory: true,
      },
    });
    const txCount = await prisma.inventoryTransaction.count({
      where: { inventoryId: inv.id },
    });
    if (txCount === 0) {
      await prisma.inventoryTransaction.create({
        data: {
          inventoryId: inv.id,
          type: 'INITIAL_SEED',
          quantityChange: initialQty,
          previousStock: 0,
          newStock: initialQty,
          referenceType: 'SEED',
          note: 'Initial demo stock allocation',
        },
      });
    }
  }

  // 5. Users (Admin + Demo Customer)
  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@rvnutrifoods.example').toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'ChangeMeAdmin#2026';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  const adminUser = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      name: 'RV Nutrifoods Admin',
      email: adminEmail,
      phone: '9876543210',
      passwordHash: adminHash,
      role: 'ADMIN',
      isActive: true,
      isDemo: true,
    },
  });

  const customerEmail = (
    process.env.SEED_DEMO_CUSTOMER_EMAIL || 'customer@rvnutrifoods.example'
  ).toLowerCase();
  const customerPassword = process.env.SEED_DEMO_CUSTOMER_PASSWORD || 'ChangeMeCustomer#2026';
  const customerHash = await bcrypt.hash(customerPassword, 12);

  const demoCustomer = await prisma.user.upsert({
    where: { email: customerEmail },
    update: {},
    create: {
      name: 'Aarav Mehta (Demo)',
      email: customerEmail,
      phone: '9820011223',
      passwordHash: customerHash,
      role: 'CUSTOMER',
      isActive: true,
      isDemo: true,
    },
  });

  // Saved demo address
  const addrCount = await prisma.address.count({ where: { userId: demoCustomer.id } });
  if (addrCount === 0) {
    await prisma.address.create({
      data: {
        userId: demoCustomer.id,
        label: 'Home',
        fullName: 'Aarav Mehta',
        phone: '9820011223',
        email: customerEmail,
        houseNo: '402, Botanical Residency',
        street: 'MG Road',
        area: 'Indiranagar',
        city: 'Bengaluru',
        state: 'Karnataka',
        pincode: '560038',
        landmark: 'Near Metro Station',
        isDefault: true,
      },
    });
  }

  // 6. Demo Coupons (explicitly flagged isDemo: true)
  const demoCoupons = [
    {
      code: 'WELCOME10',
      title: '10% Off First Order (Demo)',
      description: 'Demo coupon example — 10% off up to ₹300 on orders of ₹999+.',
      discountType: 'PERCENTAGE',
      discountValue: 10,
      minOrderPaise: 99900,
      maxDiscountPaise: 30000,
      usageLimit: 500,
      perCustomerLimit: 1,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      isActive: true,
      isDemo: true,
    },
    {
      code: 'RVFIRST',
      title: '₹150 Off (Demo)',
      description: 'Demo coupon example — flat ₹150 off orders of ₹1,200+.',
      discountType: 'FIXED',
      discountValue: 15000,
      minOrderPaise: 120000,
      maxDiscountPaise: 15000,
      usageLimit: 200,
      perCustomerLimit: 1,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      isActive: true,
      isDemo: true,
    },
    {
      code: 'SAVE15',
      title: '15% Off Bundle (Demo)',
      description: 'Demo coupon example — 15% off up to ₹500 on orders of ₹2,000+.',
      discountType: 'PERCENTAGE',
      discountValue: 15,
      minOrderPaise: 200000,
      maxDiscountPaise: 50000,
      usageLimit: 300,
      perCustomerLimit: 2,
      expiresAt: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      isActive: true,
      isDemo: true,
    },
  ];

  for (const coupon of demoCoupons) {
    await prisma.coupon.upsert({
      where: { code: coupon.code },
      update: {},
      create: coupon,
    });
  }

  // 7. Demo historical orders for Admin Analytics (clearly tagged isDemo: true)
  const existingOrders = await prisma.order.count({ where: { isDemo: true } });
  if (existingOrders === 0) {
    const sampleAddress = {
      fullName: 'Aarav Mehta',
      phone: '9820011223',
      email: customerEmail,
      houseNo: '402, Botanical Residency',
      street: 'MG Road',
      area: 'Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      pincode: '560038',
      landmark: 'Near Metro Station',
    };

    const now = new Date();
    const demoSpecs = [
      { daysAgo: 2, product: collagenProduct, qty: 1, status: 'CONFIRMED', pay: 'PAID' },
      { daysAgo: 6, product: creatineProduct, qty: 2, status: 'SHIPPED', pay: 'PAID' },
      { daysAgo: 18, product: collagenProduct, qty: 2, status: 'DELIVERED', pay: 'PAID' },
      { daysAgo: 42, product: creatineProduct, qty: 1, status: 'DELIVERED', pay: 'PAID' },
      { daysAgo: 75, product: collagenProduct, qty: 1, status: 'DELIVERED', pay: 'PAID' },
      { daysAgo: 110, product: collagenProduct, qty: 2, status: 'DELIVERED', pay: 'PAID' },
    ];

    for (let i = 0; i < demoSpecs.length; i += 1) {
      const spec = demoSpecs[i];
      const createdAt = new Date(now.getTime() - spec.daysAgo * 24 * 60 * 60 * 1000);
      const subtotal = spec.product.pricePaise * spec.qty;
      const shipping = subtotal >= 149900 ? 0 : 9900;
      const total = subtotal + shipping;
      const orderNumber = `RV-DEMO-${String(1001 + i)}`;

      const order = await prisma.order.create({
        data: {
          orderNumber,
          userId: demoCustomer.id,
          status: spec.status,
          paymentStatus: spec.pay,
          subtotalPaise: subtotal,
          discountPaise: 0,
          taxPaise: 0,
          shippingPaise: shipping,
          totalPaise: total,
          shippingAddressJson: sampleAddress,
          billingAddressJson: sampleAddress,
          estimatedDelivery: 'Demo order record',
          isDemo: true,
          createdAt,
          items: {
            create: {
              productId: spec.product.id,
              productName: spec.product.name,
              productSku: spec.product.sku,
              productSlug: spec.product.slug,
              productImage: spec.product.assetKey,
              unitPricePaise: spec.product.pricePaise,
              compareAtPaise: spec.product.compareAtPricePaise,
              quantity: spec.qty,
              totalPaise: subtotal,
            },
          },
          payments: {
            create: {
              gateway: 'RAZORPAY_DEMO',
              amountPaise: total,
              status: spec.pay,
              method: 'demo_seed',
              signatureVerified: true,
              paidAt: createdAt,
              createdAt,
            },
          },
          statusHistory: {
            create: {
              toStatus: spec.status,
              note: 'Seeded demo order for analytics preview',
              changedById: adminUser.id,
              createdAt,
            },
          },
        },
      });

      if (spec.status === 'SHIPPED' || spec.status === 'DELIVERED') {
        await prisma.shipment.create({
          data: {
            orderId: order.id,
            carrier: 'Demo Courier',
            trackingNumber: `DEMO-${10000 + i}`,
            status: spec.status === 'DELIVERED' ? 'DELIVERED' : 'IN_TRANSIT',
            shippedAt: createdAt,
            deliveredAt: spec.status === 'DELIVERED' ? new Date(createdAt.getTime() + 3 * 86400000) : null,
          },
        });
      }
    }
  }

  console.log('[seed] Done.');
  console.log(`[seed] Admin account: ${adminEmail} (password from SEED_ADMIN_PASSWORD or .env.example default)`);
  console.log(`[seed] Demo customer: ${customerEmail}`);
}

main()
  .catch((err) => {
    console.error('[seed] Failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
