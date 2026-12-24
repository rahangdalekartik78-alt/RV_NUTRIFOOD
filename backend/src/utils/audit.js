import { prisma } from '../config/prisma.js';

export async function logAdminAction({ req, adminId, action, entityType, entityId = null, details = null }) {
  try {
    const actorId = adminId || req?.user?.id;
    if (!actorId) return;
    await prisma.adminAuditLog.create({
      data: {
        adminId: actorId,
        action,
        entityType,
        entityId,
        details: details || undefined,
        ipAddress: req?.ip || req?.socket?.remoteAddress || null,
        userAgent: req?.get?.('user-agent') || null,
      },
    });
  } catch (err) {
    console.warn('[audit] Failed to record audit log:', err.message);
  }
}
