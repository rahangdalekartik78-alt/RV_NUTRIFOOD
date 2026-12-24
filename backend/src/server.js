import { createApp } from './app.js';
import { env } from './config/env.js';
import { prisma } from './config/prisma.js';
import { closeRedis, getRedisClient } from './config/redis.js';

const app = createApp();

// Initialize optional Redis cache connection without crashing if unavailable
getRedisClient();

const server = app.listen(env.port, '0.0.0.0', () => {
  console.log(`[server] RV Nutrifoods API listening on 0.0.0.0:${env.port} (${env.nodeEnv})`);
  console.log(`[server] Allowing frontend origin: ${env.frontendUrl}`);
  if (!env.databaseUrl) {
    console.warn('[server] DATABASE_URL is not configured — database-backed routes are unavailable.');
  }
  if (!env.isRazorpayConfigured) {
    console.warn('[server] Razorpay keys not configured yet — add them in backend/.env to process payments.');
  }
});

async function shutdown(signal) {
  console.log(`[server] Received ${signal}, closing gracefully...`);
  server.close(async () => {
    await Promise.allSettled([prisma.$disconnect(), closeRedis()]);
    process.exit(0);
  });
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
