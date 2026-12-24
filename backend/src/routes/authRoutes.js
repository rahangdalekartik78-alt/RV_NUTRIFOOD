import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import {
  ADMIN_COOKIE_NAME,
  AUTH_COOKIE_NAME,
  GUEST_CART_COOKIE_NAME,
  generateRandomToken,
  getCookieOptions,
  hashPassword,
  sha256Hex,
  signAuthToken,
  verifyPassword,
} from '../utils/crypto.js';
import { validateBody } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
} from '../validators/schemas.js';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { authLimiter } from '../middleware/rateLimiter.js';
import { mergeGuestCartIntoUserCart } from '../services/cartService.js';
import { logAdminAction } from '../utils/audit.js';

const router = Router();

function safeUserResponse(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    role: user.role,
    isActive: user.isActive,
    isDemo: user.isDemo,
    createdAt: user.createdAt,
    lastLoginAt: user.lastLoginAt,
  };
}

// POST /api/auth/register
router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email, phone, password, remember } = req.body;
    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError(409, 'An account with this email already exists.', 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        name,
        email,
        phone: phone || null,
        passwordHash,
        role: 'CUSTOMER',
        lastLoginAt: new Date(),
      },
    });

    const guestSessionId = req.cookies?.[GUEST_CART_COOKIE_NAME];
    if (guestSessionId) {
      await mergeGuestCartIntoUserCart(guestSessionId, user.id).catch(() => {});
    }

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions({ remember }));
    res.clearCookie(GUEST_CART_COOKIE_NAME, { path: '/' });

    res.status(201).json({
      success: true,
      user: safeUserResponse(user),
      token: env.isProd ? undefined : token,
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password, remember } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || user.deletedAt) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }
    if (!user.isActive) {
      throw new AppError(403, 'Your account has been disabled. Please contact support.', 'ACCOUNT_DISABLED');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, 'Invalid email or password.', 'INVALID_CREDENTIALS');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const guestSessionId = req.cookies?.[GUEST_CART_COOKIE_NAME];
    if (guestSessionId) {
      await mergeGuestCartIntoUserCart(guestSessionId, user.id).catch(() => {});
    }

    const token = signAuthToken(user);
    res.cookie(AUTH_COOKIE_NAME, token, getCookieOptions({ remember }));
    res.clearCookie(GUEST_CART_COOKIE_NAME, { path: '/' });

    res.json({
      success: true,
      user: safeUserResponse(user),
    });
  })
);

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie(AUTH_COOKIE_NAME, { path: '/' });
  res.json({ success: true, message: 'Signed out successfully.' });
});

// GET /api/auth/me
router.get(
  '/me',
  requireAuth,
  asyncHandler(async (req, res) => {
    res.json({ success: true, user: safeUserResponse(req.user) });
  })
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    let devResetToken;
    if (user && user.isActive && !user.deletedAt) {
      const rawToken = generateRandomToken(32);
      const tokenHash = sha256Hex(rawToken);
      const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

      await prisma.passwordResetToken.create({
        data: { userId: user.id, tokenHash, expiresAt },
      });

      if (env.allowDevResetTokenPreview) {
        devResetToken = rawToken;
      }
    }

    res.json({
      success: true,
      message:
        'If an account exists for that email, password reset instructions have been prepared.',
      ...(devResetToken
        ? {
            devPreviewNote: 'Development mode only — configure SMTP for production email delivery.',
            devResetToken,
          }
        : {}),
    });
  })
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  authLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const { token, password } = req.body;
    const tokenHash = sha256Hex(token);

    const record = await prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError(400, 'Reset link is invalid or has expired.', 'INVALID_RESET_TOKEN');
    }

    const passwordHash = await hashPassword(password);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({ success: true, message: 'Password updated successfully. You can now sign in.' });
  })
);

// ============================================================
// INDEPENDENT ADMIN AUTHENTICATION
// ============================================================

// POST /api/auth/admin/login
router.post(
  '/admin/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password, remember } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    if (!user || user.deletedAt || !user.isActive) {
      throw new AppError(401, 'Invalid admin credentials.', 'INVALID_CREDENTIALS');
    }
    if (user.role !== 'ADMIN') {
      throw new AppError(403, 'This account does not have admin access.', 'FORBIDDEN');
    }

    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      throw new AppError(401, 'Invalid admin credentials.', 'INVALID_CREDENTIALS');
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signAuthToken(user);
    res.cookie(ADMIN_COOKIE_NAME, token, getCookieOptions({ remember }));

    await logAdminAction({
      req,
      adminId: user.id,
      action: 'ADMIN_LOGIN',
      entityType: 'User',
      entityId: user.id,
    });

    res.json({ success: true, admin: safeUserResponse(user) });
  })
);

// POST /api/auth/admin/logout
router.post('/admin/logout', (_req, res) => {
  res.clearCookie(ADMIN_COOKIE_NAME, { path: '/' });
  res.json({ success: true, message: 'Admin signed out.' });
});

// GET /api/auth/admin/me
router.get(
  '/admin/me',
  requireAdmin,
  asyncHandler(async (req, res) => {
    res.json({ success: true, admin: safeUserResponse(req.user) });
  })
);

export default router;
