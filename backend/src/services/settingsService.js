import { prisma } from '../config/prisma.js';
import { cacheDel, cacheGet, cacheSet } from '../config/redis.js';

const SETTINGS_CACHE_KEY = 'store:settings:default';

export async function getStoreSettings() {
  const cached = await cacheGet(SETTINGS_CACHE_KEY);
  if (cached) return cached;

  let settings = await prisma.storeSetting.findUnique({ where: { id: 'default' } });
  if (!settings) {
    settings = await prisma.storeSetting.create({
      data: {
        id: 'default',
        storeName: 'RV Nutrifoods',
        storeEmail: 'support@rvnutrifoods.example',
        currency: 'INR',
        shippingFeePaise: 9900,
        freeShippingAbovePaise: 149900,
        taxRatePercent: 0,
        estimatedDeliveryText: '3–7 business days (configurable in Admin Settings)',
        returnWindowDays: 7,
      },
    });
  }

  await cacheSet(SETTINGS_CACHE_KEY, settings, 300);
  return settings;
}

export async function updateStoreSettings(data) {
  const updated = await prisma.storeSetting.upsert({
    where: { id: 'default' },
    update: data,
    create: { id: 'default', ...data },
  });
  await cacheDel(SETTINGS_CACHE_KEY);
  return updated;
}
