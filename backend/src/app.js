import path from 'node:path';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import morgan from 'morgan';
import { env } from './config/env.js';
import { checkDatabaseHealth } from './config/prisma.js';
import { checkRedisHealth } from './config/redis.js';
import { globalLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import authRoutes from './routes/authRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import checkoutRoutes from './routes/checkoutRoutes.js';
import webhookRoutes from './routes/webhookRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import customerRoutes from './routes/customerRoutes.js';
import adminRoutes from './routes/adminRoutes.js';

export function createApp() {
  const app = express();

  app.set('trust proxy', 1);

  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: 'cross-origin' },
    })
  );

  const allowedOrigins = env.frontendUrl
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        if (!env.isProd && /^http:\/\/localhost:\d+$/.test(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
      methods: ['GET', 'HEAD', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
      allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
    })
  );

  app.use(morgan(env.isProd ? 'combined' : 'dev'));
  app.use(cookieParser());

  // CRITICAL: Mount Razorpay webhook BEFORE express.json() so HMAC signature checks use the exact raw body.
  app.use('/api/webhooks', express.raw({ type: 'application/json', limit: '2mb' }), webhookRoutes);

  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));
  app.use(globalLimiter);

  // Serve uploaded product images
  app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

  // Health endpoint
  app.get('/api/health', async (_req, res) => {
    const [db, redis] = await Promise.all([checkDatabaseHealth(), checkRedisHealth()]);
    const databaseReady = db.connected && db.schemaReady;
    res.status(databaseReady ? 200 : 503).json({
      success: databaseReady,
      server: 'ok',
      api: 'available',
      database: {
        ...db,
        status: !db.configured
          ? 'not_configured'
          : !db.connected
            ? 'unavailable'
            : db.schemaReady
              ? 'connected'
              : 'schema_not_ready',
      },
      redis: {
        ...redis,
        status: !redis.configured
          ? 'not_configured'
          : redis.connected
            ? 'connected'
            : 'unavailable',
      },
      timestamp: new Date().toISOString(),
    });
  });

  // REST API routes
  app.use('/api/auth', authRoutes);
  app.use('/api', productRoutes);
  app.use('/api/cart', cartRoutes);
  app.use('/api', checkoutRoutes);
  app.use('/api/orders', orderRoutes);
  app.use('/api/customer', customerRoutes);
  app.use('/api/admin', adminRoutes);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
