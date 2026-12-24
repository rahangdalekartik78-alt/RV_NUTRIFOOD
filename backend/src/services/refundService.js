import { prisma } from '../config/prisma.js';
import { getRazorpayClient } from '../config/razorpay.js';
import { invalidateDashboardCaches } from '../config/redis.js';
import { AppError } from '../utils/errors.js';
import { generateRefundNumber } from '../utils/crypto.js';
import { logAdminAction } from '../utils/audit.js';

export async function requestCustomerRefund({ userId, orderId, reason, customerNote, amountPaise }) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: {
      payments: { where: { status: { in: ['PAID', 'PARTIALLY_REFUNDED'] } }, orderBy: { paidAt: 'desc' } },
      refunds: true,
    },
  });

  if (!order) {
    throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  }

  const paidPayment = order.payments[0];
  if (!paidPayment) {
    throw new AppError(400, 'No completed payment exists for this order to refund.', 'NOT_REFUNDABLE');
  }

  const existingOpen = order.refunds.find((r) =>
    ['REQUESTED', 'UNDER_REVIEW', 'APPROVED', 'PROCESSING'].includes(r.status)
  );
  if (existingOpen) {
    throw new AppError(409, 'A refund request is already open for this order.', 'DUPLICATE_REFUND_REQUEST');
  }

  const remainingRefundablePaise = Math.max(0, paidPayment.amountPaise - paidPayment.refundedPaise);
  if (remainingRefundablePaise <= 0) {
    throw new AppError(400, 'This payment has already been fully refunded.', 'ALREADY_REFUNDED');
  }

  const targetAmount = amountPaise ? Math.min(amountPaise, remainingRefundablePaise) : remainingRefundablePaise;

  const refund = await prisma.$transaction(async (tx) => {
    const created = await tx.refund.create({
      data: {
        refundNumber: generateRefundNumber(),
        orderId: order.id,
        paymentId: paidPayment.id,
        userId,
        amountPaise: targetAmount,
        reason,
        customerNote: customerNote || null,
        status: 'REQUESTED',
        isPartial: targetAmount < paidPayment.amountPaise,
      },
    });

    if (['CONFIRMED', 'PROCESSING', 'PACKED', 'SHIPPED', 'DELIVERED'].includes(order.status)) {
      await tx.order.update({
        where: { id: order.id },
        data: { status: 'RETURN_REQUESTED' },
      });
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: order.status,
          toStatus: 'RETURN_REQUESTED',
          note: `Return/refund requested (${created.refundNumber}): ${reason}`,
          changedById: userId,
        },
      });
    }

    return created;
  });

  await invalidateDashboardCaches();
  return refund;
}

export async function processAdminRefund({ req, refundId, action, amountPaise, adminNote }) {
  const refund = await prisma.refund.findUnique({
    where: { id: refundId },
    include: { payment: true, order: true },
  });
  if (!refund) {
    throw new AppError(404, 'Refund record not found.', 'REFUND_NOT_FOUND');
  }
  if (['COMPLETED', 'REJECTED'].includes(refund.status)) {
    throw new AppError(400, `Refund is already ${refund.status}.`, 'REFUND_FINALIZED');
  }

  if (action === 'UNDER_REVIEW' || action === 'APPROVE' || action === 'REJECT') {
    const statusMap = {
      UNDER_REVIEW: 'UNDER_REVIEW',
      APPROVE: 'APPROVED',
      REJECT: 'REJECTED',
    };
    const nextStatus = statusMap[action];
    const updated = await prisma.refund.update({
      where: { id: refund.id },
      data: {
        status: nextStatus,
        adminNote: adminNote ?? refund.adminNote,
        processedById: req.user.id,
        ...(amountPaise ? { amountPaise, isPartial: amountPaise < refund.payment.amountPaise } : {}),
      },
    });
    await logAdminAction({
      req,
      action: `REFUND_${action}`,
      entityType: 'Refund',
      entityId: refund.id,
      details: { orderNumber: refund.order.orderNumber, adminNote },
    });
    await invalidateDashboardCaches();
    return updated;
  }

  // PROCESS via Razorpay Refunds API
  const payment = refund.payment;
  if (!payment || !['PAID', 'PARTIALLY_REFUNDED'].includes(payment.status)) {
    throw new AppError(400, 'Original payment is not eligible for refund.', 'INVALID_PAYMENT_STATE');
  }

  const remainingPaise = payment.amountPaise - payment.refundedPaise;
  const refundAmount = amountPaise ?? refund.amountPaise;
  if (refundAmount <= 0 || refundAmount > remainingPaise) {
    throw new AppError(
      400,
      `Refund amount must be between ₹1 and remaining refundable balance (${remainingPaise / 100} INR).`,
      'INVALID_REFUND_AMOUNT'
    );
  }

  if (payment.gateway === 'RAZORPAY_DEMO' || !payment.razorpayPaymentId) {
    throw new AppError(
      400,
      'This is a seeded demo payment without a live Razorpay payment ID. Live refunds require a verified Razorpay test/live payment ID.',
      'NO_RAZORPAY_PAYMENT_ID'
    );
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) {
    throw new AppError(
      503,
      'Razorpay keys are not configured on the backend.',
      'RAZORPAY_NOT_CONFIGURED'
    );
  }

  await prisma.refund.update({
    where: { id: refund.id },
    data: { status: 'PROCESSING', processedById: req.user.id },
  });

  let rpRefund;
  try {
    rpRefund = await razorpay.payments.refund(payment.razorpayPaymentId, {
      amount: refundAmount,
      speed: 'normal',
      notes: {
        refundNumber: refund.refundNumber,
        orderNumber: refund.order.orderNumber,
      },
    });
  } catch (err) {
    await prisma.refund.update({
      where: { id: refund.id },
      data: {
        status: 'FAILED',
        failureReason: err?.error?.description || err.message || 'Razorpay refund API error.',
      },
    });
    throw new AppError(
      502,
      `Razorpay refund failed: ${err?.error?.description || err.message}`,
      'RAZORPAY_REFUND_FAILED'
    );
  }

  const updated = await prisma.$transaction(async (tx) => {
    const newPaymentRefunded = payment.refundedPaise + refundAmount;
    const isFullyRefunded = newPaymentRefunded >= payment.amountPaise;
    const nextPaymentStatus = isFullyRefunded ? 'REFUNDED' : 'PARTIALLY_REFUNDED';

    await tx.payment.update({
      where: { id: payment.id },
      data: {
        refundedPaise: newPaymentRefunded,
        status: nextPaymentStatus,
      },
    });

    await tx.order.update({
      where: { id: refund.orderId },
      data: {
        refundedPaise: { increment: refundAmount },
        paymentStatus: nextPaymentStatus,
        ...(isFullyRefunded ? { status: 'RETURNED' } : {}),
      },
    });

    if (isFullyRefunded) {
      await tx.orderStatusHistory.create({
        data: {
          orderId: refund.orderId,
          fromStatus: refund.order.status,
          toStatus: 'RETURNED',
          note: `Full refund processed (${rpRefund.id}).`,
          changedById: req.user.id,
        },
      });
    }

    return tx.refund.update({
      where: { id: refund.id },
      data: {
        razorpayRefundId: rpRefund.id,
        amountPaise: refundAmount,
        isPartial: !isFullyRefunded,
        status: 'COMPLETED',
        adminNote: adminNote ?? refund.adminNote,
        processedAt: new Date(),
      },
    });
  });

  await logAdminAction({
    req,
    action: 'REFUND_PROCESSED',
    entityType: 'Refund',
    entityId: refund.id,
    details: { razorpayRefundId: rpRefund.id, amountPaise: refundAmount },
  });
  await invalidateDashboardCaches();
  return updated;
}
