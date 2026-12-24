import { prisma } from '../config/prisma.js';
import { AppError } from '../utils/errors.js';
import {
  ADMIN_COOKIE_NAME,
  AUTH_COOKIE_NAME,
  verifyAuthToken,
} from '../utils/crypto.js';

function extractToken(req, cookieName) {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return req.cookies?.[cookieName] || null;
}

async function resolveUserFromToken(token) {
  if (!token) return null;
  let payload;
  try {
    payload = verifyAuthToken(token);
  } catch {
    return null;
  }
  if (!payload?.sub) return null;
  const user = await prisma.user.findUnique({
    where: { id: payload.sub },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      isActive: true,
      isDemo: true,
      deletedAt: true,
      createdAt: true,
      lastLoginAt: true,
    },
  });
  if (!user || !user.isActive || user.deletedAt) return null;
  return user;
}

export async function optionalAuth(req, _res, next) {
  try {
    const token = extractToken(req, AUTH_COOKIE_NAME);
    req.user = await resolveUserFromToken(token);
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAuth(req, _res, next) {
  try {
    const token = extractToken(req, AUTH_COOKIE_NAME);
    const user = await resolveUserFromToken(token);
    if (!user) {
      return next(new AppError(401, 'Authentication required. Please sign in.', 'UNAUTHORIZED'));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireAdmin(req, _res, next) {
  try {
    // Admin dashboard uses its own independent cookie (`rv_admin_token`),
    // falling back to Bearer token ONLY if the resolved user has role ADMIN.
    const adminToken = extractToken(req, ADMIN_COOKIE_NAME);
    let user = await resolveUserFromToken(adminToken);

    if (!user) {
      return next(new AppError(401, 'Admin authentication required.', 'ADMIN_UNAUTHORIZED'));
    }
    if (user.role !== 'ADMIN') {
      return next(new AppError(403, 'Access denied. Admin privileges required.', 'FORBIDDEN'));
    }
    req.user = user;
    next();
  } catch (err) {
    next(err);
  }
}
