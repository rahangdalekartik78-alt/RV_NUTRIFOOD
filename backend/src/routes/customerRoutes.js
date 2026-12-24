import { Router } from 'express';
import { prisma } from '../config/prisma.js';
import { asyncHandler, AppError } from '../utils/errors.js';
import { requireAuth } from '../middleware/auth.js';
import { validateBody } from '../middleware/validate.js';
import {
  addressSchema,
  changePasswordSchema,
  profileUpdateSchema,
} from '../validators/schemas.js';
import { hashPassword, verifyPassword } from '../utils/crypto.js';

const router = Router();
router.use(requireAuth);

// GET /api/customer/profile
router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const [orderCount, addressCount, refundCount] = await Promise.all([
      prisma.order.count({ where: { userId: req.user.id } }),
      prisma.address.count({ where: { userId: req.user.id } }),
      prisma.refund.count({ where: { userId: req.user.id } }),
    ]);

    res.json({
      success: true,
      profile: req.user,
      stats: { orderCount, addressCount, refundCount },
    });
  })
);

// PATCH /api/customer/profile
router.patch(
  '/profile',
  validateBody(profileUpdateSchema),
  asyncHandler(async (req, res) => {
    const updated = await prisma.user.update({
      where: { id: req.user.id },
      data: {
        name: req.body.name,
        phone: req.body.phone || null,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        createdAt: true,
      },
    });
    res.json({ success: true, profile: updated });
  })
);

// POST /api/customer/change-password
router.post(
  '/change-password',
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({ where: { id: req.user.id } });
    const valid = await verifyPassword(req.body.currentPassword, user.passwordHash);
    if (!valid) {
      throw new AppError(400, 'Current password is incorrect.', 'INVALID_PASSWORD');
    }
    const passwordHash = await hashPassword(req.body.newPassword);
    await prisma.user.update({ where: { id: user.id }, data: { passwordHash } });
    res.json({ success: true, message: 'Password updated successfully.' });
  })
);

// GET /api/customer/addresses
router.get(
  '/addresses',
  asyncHandler(async (req, res) => {
    const addresses = await prisma.address.findMany({
      where: { userId: req.user.id },
      orderBy: [{ isDefault: 'desc' }, { updatedAt: 'desc' }],
    });
    res.json({ success: true, addresses });
  })
);

// POST /api/customer/addresses
router.post(
  '/addresses',
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId: req.user.id },
          data: { isDefault: false },
        });
      }
      const existingCount = await tx.address.count({ where: { userId: req.user.id } });
      return tx.address.create({
        data: {
          userId: req.user.id,
          label: data.label,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email || null,
          houseNo: data.houseNo,
          street: data.street,
          area: data.area,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          landmark: data.landmark || null,
          isDefault: data.isDefault || existingCount === 0,
        },
      });
    });
    res.status(201).json({ success: true, address });
  })
);

// PATCH /api/customer/addresses/:id
router.patch(
  '/addresses/:id',
  validateBody(addressSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.address.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND');
    }
    const data = req.body;
    const address = await prisma.$transaction(async (tx) => {
      if (data.isDefault) {
        await tx.address.updateMany({
          where: { userId: req.user.id },
          data: { isDefault: false },
        });
      }
      return tx.address.update({
        where: { id: existing.id },
        data: {
          label: data.label,
          fullName: data.fullName,
          phone: data.phone,
          email: data.email || null,
          houseNo: data.houseNo,
          street: data.street,
          area: data.area,
          city: data.city,
          state: data.state,
          pincode: data.pincode,
          landmark: data.landmark || null,
          isDefault: data.isDefault,
        },
      });
    });
    res.json({ success: true, address });
  })
);

// DELETE /api/customer/addresses/:id
router.delete(
  '/addresses/:id',
  asyncHandler(async (req, res) => {
    const existing = await prisma.address.findFirst({
      where: { id: req.params.id, userId: req.user.id },
    });
    if (!existing) {
      throw new AppError(404, 'Address not found.', 'ADDRESS_NOT_FOUND');
    }
    await prisma.address.delete({ where: { id: existing.id } });
    res.json({ success: true });
  })
);

// GET /api/customer/refunds
router.get(
  '/refunds',
  asyncHandler(async (req, res) => {
    const refunds = await prisma.refund.findMany({
      where: { userId: req.user.id },
      include: { order: { select: { id: true, orderNumber: true, totalPaise: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, refunds });
  })
);

export default router;
