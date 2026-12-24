import { prisma } from '../config/prisma.js';
import { env } from '../config/env.js';
import { getRazorpayClient } from '../config/razorpay.js';
import { cacheDel, invalidateDashboardCaches } from '../config/redis.js';
import { AppError } from '../utils/errors.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../utils/crypto.js';
import { clearCart } from './cartService.js';

export async function createRazorpayOrderForCustomer({ userId, orderId }) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { payments: { orderBy: { createdAt: 'desc' } } },
  });

  if (!order) {
    throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  }
  if (order.paymentStatus === 'PAID') {
    throw new AppError(400, 'This order has already been paid.', 'ORDER_ALREADY_PAID');
  }
  if (order.status === 'CANCELLED') {
    throw new AppError(400, 'Cancelled orders cannot be paid.', 'ORDER_CANCELLED');
  }

  // Reuse an existing pending Razorpay order on retry to prevent duplicates
  const existingPending = order.payments.find(
    (p) => p.status === 'PENDING' && p.razorpayOrderId
  );
  if (existingPending) {
    return {
      orderId: order.id,
      orderNumber: order.orderNumber,
      razorpayOrderId: existingPending.razorpayOrderId,
      amountPaise: existingPending.amountPaise,
      currency: existingPending.currency,
      keyId: env.razorpayKeyId,
      reused: true,
    };
  }

  const razorpay = getRazorpayClient();
  if (!razorpay) {
    throw new AppError(
      503,
      'Razorpay test keys are not configured on the backend yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to enable checkout payments.',
      'RAZORPAY_NOT_CONFIGURED'
    );
  }

  const rpOrder = await razorpay.orders.create({
    amount: order.totalPaise,
    currency: 'INR',
    receipt: order.orderNumber,
    notes: {
      orderId: order.id,
      orderNumber: order.orderNumber,
      userId,
    },
  });

  await prisma.payment.create({
    data: {
      orderId: order.id,
      gateway: 'RAZORPAY',
      razorpayOrderId: rpOrder.id,
      amountPaise: order.totalPaise,
      currency: 'INR',
      status: 'PENDING',
      metadata: { receipt: rpOrder.receipt },
    },
  });

  return {
    orderId: order.id,
    orderNumber: order.orderNumber,
    razorpayOrderId: rpOrder.id,
    amountPaise: order.totalPaise,
    currency: 'INR',
    keyId: env.razorpayKeyId,
    reused: false,
  };
}

export async function verifyAndCapturePayment({
  userId,
  orderId,
  razorpayOrderId,
  razorpayPaymentId,
  razorpaySignature,
}) {
  const order = await prisma.order.findFirst({
    where: { id: orderId, userId },
    include: { payments: true },
  });
  if (!order) {
    throw new AppError(404, 'Order not found.', 'ORDER_NOT_FOUND');
  }

  const payment = order.payments.find((p) => p.razorpayOrderId === razorpayOrderId);
  if (!payment) {
    throw new AppError(404, 'Matching payment record not found.', 'PAYMENT_NOT_FOUND');
  }

  // Idempotent return if already verified
  if (payment.status === 'PAID' && payment.razorpayPaymentId === razorpayPaymentId) {
    return { verified: true, alreadyPaid: true, orderId: order.id, orderNumber: order.orderNumber };
  }

  if (!env.isRazorpayConfigured) {
    throw new AppError(503, 'Razorpay secret is not configured.', 'RAZORPAY_NOT_CONFIGURED');
  }

  const isValid = verifyRazorpayPaymentSignature({
    orderId: razorpayOrderId,
    paymentId: razorpayPaymentId,
    signature: razorpaySignature,
    secret: env.razorpayKeySecret,
  });

  if (!isValid) {
    await prisma.payment.update({
      where: { id: payment.id },
      data: {
        status: 'FAILED',
        failureReason: 'Invalid Razorpay payment signature.',
      },
    });
    throw new AppError(400, 'Payment signature verification failed.', 'INVALID_SIGNATURE');
  }

  await prisma.$transaction(async (tx) => {
    await tx.payment.update({
      where: { id: payment.id },
      data: {
        razorpayPaymentId,
        razorpaySignature,
        status: 'PAID',
        signatureVerified: true,
        paidAt: new Date(),
      },
    });

    const nextStatus = order.status === 'PENDING' ? 'CONFIRMED' : order.status;
    await tx.order.update({
      where: { id: order.id },
      data: {
        paymentStatus: 'PAID',
        status: nextStatus,
      },
    });

    if (order.status === 'PENDING') {
      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          fromStatus: 'PENDING',
          toStatus: 'CONFIRMED',
          note: `Payment verified (${razorpayPaymentId}).`,
          changedById: userId,
        },
      });
    }
  });

  // Clear customer's cart after confirmed payment
  await clearCart({ userId });
  await Promise.all([
    cacheDel(`checkout:order:${order.id}`),
    invalidateDashboardCaches(),
  ]);

  return { verified: true, orderId: order.id, orderNumber: order.orderNumber };
}

export async function handleRazorpayWebhook({ rawBody, signature, eventHeaderId }) {
  if (!env.isWebhookConfigured) {
    throw new AppError(503, 'Webhook secret is not configured.', 'WEBHOOK_NOT_CONFIGURED');
  }

  const isValid = verifyRazorpayWebhookSignature({
    rawBody,
    signature,
    secret: env.razorpayWebhookSecret,
  });

  let payload;
  try {
    payload = JSON.parse(Buffer.isBuffer(rawBody) ? rawBody.toString('utf8') : String(rawBody));
  } catch {
    throw new AppError(400, 'Invalid webhook JSON payload.', 'INVALID_WEBHOOK_PAYLOAD');
  }

  const eventType = payload?.event || 'unknown';
  const eventId =
    eventHeaderId ||
    `${eventType}:${payload?.payload?.payment?.entity?.id || payload?.payload?.refund?.entity?.id || Date.now()}`;

  if (!isValid) {
    await prisma.webhookEvent
      .create({
        data: {
          provider: 'RAZORPAY',
          eventId: `invalid:${eventId}:${Date.now()}`,
          eventType,
          payload,
          signatureValid: false,
          processed: false,
          processingError: 'Invalid webhook signature.',
        },
      })
      .catch(() => {});
    throw new AppError(401, 'Invalid Razorpay webhook signature.', 'INVALID_WEBHOOK_SIGNATURE');
  }

  // Idempotency guard: ignore duplicate event deliveries
  const existing = await prisma.webhookEvent.findUnique({ where: { eventId } });
  if (existing && existing.processed) {
    return { duplicate: true, eventId };
  }

  const webhookRecord =
    existing ||
    (await prisma.webhookEvent.create({
      data: {
        provider: 'RAZORPAY',
        eventId,
        eventType,
        payload,
        signatureValid: true,
        processed: false,
      },
    }));

  try {
    const paymentEntity = payload?.payload?.payment?.entity;
    const refundEntity = payload?.payload?.refund?.entity;

    if (eventType === 'payment.captured' && paymentEntity) {
      const rpOrderId = paymentEntity.order_id;
      const rpPaymentId = paymentEntity.id;
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: rpOrderId },
        include: { order: true },
      });

      if (payment) {
        await prisma.$transaction(async (tx) => {
          await tx.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: rpPaymentId,
              status: 'PAID',
              method: paymentEntity.method || payment.method,
              webhookVerified: true,
              paidAt: payment.paidAt || new Date(),
            },
          });

          if (payment.order.paymentStatus !== 'PAID') {
            const nextStatus = payment.order.status === 'PENDING' ? 'CONFIRMED' : payment.order.status;
            await tx.order.update({
              where: { id: payment.orderId },
              data: {
                paymentStatus: 'PAID',
                status: nextStatus,
              },
            });
            if (payment.order.status === 'PENDING') {
              await tx.orderStatusHistory.create({
                data: {
                  orderId: payment.orderId,
                  fromStatus: 'PENDING',
                  toStatus: 'CONFIRMED',
                  note: `Confirmed via Razorpay webhook (${rpPaymentId}).`,
                },
              });
            }
          }
        });
        await clearCart({ userId: payment.order.userId });
      }
    } else if (eventType === 'payment.failed' && paymentEntity) {
      const rpOrderId = paymentEntity.order_id;
      const payment = await prisma.payment.findUnique({
        where: { razorpayOrderId: rpOrderId },
        include: { order: true },
      });
      if (payment && payment.status !== 'PAID') {
        await prisma.$transaction([
          prisma.payment.update({
            where: { id: payment.id },
            data: {
              razorpayPaymentId: paymentEntity.id || payment.razorpayPaymentId,
              status: 'FAILED',
              webhookVerified: true,
              failureReason: paymentEntity.error_description || 'Payment failed.',
            },
          }),
          prisma.order.update({
            where: { id: payment.orderId },
            data: { paymentStatus: 'FAILED' },
          }),
        ]);
      }
    } else if (
      (eventType === 'refund.processed' || eventType === 'refund.failed') &&
      refundEntity
    ) {
      const refund = await prisma.refund.findUnique({
        where: { razorpayRefundId: refundEntity.id },
      });
      if (refund) {
        await prisma.refund.update({
          where: { id: refund.id },
          data: {
            status: eventType === 'refund.processed' ? 'COMPLETED' : 'FAILED',
            processedAt: eventType === 'refund.processed' ? new Date() : refund.processedAt,
            failureReason: eventType === 'refund.failed' ? 'Razorpay reported refund failure.' : null,
          },
        });
      }
    }

    await prisma.webhookEvent.update({
      where: { id: webhookRecord.id },
      data: { processed: true, processedAt: new Date() },
    });

    await invalidateDashboardCaches();
    return { duplicate: false, processed: true, eventId, eventType };
  } catch (err) {
    await prisma.webhookEvent.update({
      where: { id: webhookRecord.id },
      data: { processingError: err.message },
    });
    throw err;
  }
}
