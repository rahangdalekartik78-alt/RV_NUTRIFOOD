import Redis from 'ioredis';
import { env } from './env.js';

let client = null;
let redisReady = false;
let warnedUnavailable = false;

export function getRedisClient() {
  if (!env.redisUrl) {
    return null;
  }
  if (!client) {
    client = new Redis(env.redisUrl, {
      maxRetriesPerRequest: 2,
      enableOfflineQueue: false,
      lazyConnect: true,
      retryStrategy: (times) => {
        if (times > 3) return null;
        return Math.min(times * 400, 2000);
      },
    });

    client.on('ready', () => {
      redisReady = true;
      warnedUnavailable = false;
      console.log('[redis] Connected and ready');
    });

    client.on('error', (err) => {
      redisReady = false;
      if (!warnedUnavailable) {
        warnedUnavailable = true;
        console.warn('[redis] Unavailable, degrading gracefully to PostgreSQL:', err.message);
      }
    });

    client.on('end', () => {
      redisReady = false;
    });

    client.connect().catch((err) => {
      redisReady = false;
      if (!warnedUnavailable) {
        warnedUnavailable = true;
        console.warn('[redis] Initial connection skipped:', err.message);
      }
    });
  }
  return client;
}

export function isRedisAvailable() {
  return Boolean(client && redisReady);
}

export async function cacheGet(key) {
  const redis = getRedisClient();
  if (!redis || !redisReady) return null;
  try {
    const raw = await redis.get(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

export async function cacheSet(key, value, ttlSeconds = 300) {
  const redis = getRedisClient();
  if (!redis || !redisReady) return false;
  try {
    await redis.set(key, JSON.stringify(value), 'EX', ttlSeconds);
    return true;
  } catch {
    return false;
  }
}

export async function cacheDel(...keys) {
  const redis = getRedisClient();
  if (!redis || !redisReady || keys.length === 0) return false;
  try {
    await redis.del(...keys);
    return true;
  } catch {
    return false;
  }
}

export async function cacheInvalidatePattern(pattern) {
  const redis = getRedisClient();
  if (!redis || !redisReady) return false;
  try {
    let cursor = '0';
    do {
      const [nextCursor, keys] = await redis.scan(cursor, 'MATCH', pattern, 'COUNT', 100);
      cursor = nextCursor;
      if (keys.length > 0) {
        await redis.del(...keys);
      }
    } while (cursor !== '0');
    return true;
  } catch {
    return false;
  }
}

export async function invalidateCatalogCaches() {
  await Promise.all([
    cacheInvalidatePattern('products:*'),
    cacheInvalidatePattern('inventory:*'),
    cacheInvalidatePattern('categories:*'),
  ]);
}

export async function invalidateDashboardCaches() {
  await Promise.all([
    cacheInvalidatePattern('admin:dashboard:*'),
    cacheInvalidatePattern('admin:reports:*'),
    cacheInvalidatePattern('admin:yearly:*'),
  ]);
}

export async function checkRedisHealth() {
  const redis = getRedisClient();
  if (!env.redisUrl) {
    return { configured: false, connected: false };
  }
  if (!redis || !redisReady) {
    return { configured: true, connected: false };
  }
  try {
    const pong = await redis.ping();
    return { configured: true, connected: pong === 'PONG' };
  } catch {
    return { configured: true, connected: false };
  }
}

export async function closeRedis() {
  if (client) {
    try {
      await client.quit();
    } catch {
      client.disconnect();
    }
    client = null;
    redisReady = false;
  }
}
