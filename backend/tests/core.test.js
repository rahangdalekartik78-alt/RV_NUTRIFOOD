import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import {
  calculateCouponDiscountPaise,
  calculateOrderTotals,
  csvEscape,
  paiseToRupees,
  rupeesToPaise,
} from '../src/utils/pricing.js';
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from '../src/utils/crypto.js';
import {
  addressSchema,
  adminCouponSchema,
  loginSchema,
  newPasswordSchema,
  registerSchema,
} from '../src/validators/schemas.js';

test('money conversion stays in integer paise without floating point drift', () => {
  assert.equal(rupeesToPaise(1499), 149900);
  assert.equal(rupeesToPaise(149.99), 14999);
  assert.equal(paiseToRupees(149900), 1499);
  assert.equal(paiseToRupees(9950), 99.5);
});

test('calculateOrderTotals computes subtotal, discount, tax, free shipping threshold, and total', () => {
  const settings = {
    taxRatePercent: 18,
    shippingFeePaise: 9900,
    freeShippingAbovePaise: 149900,
  };

  // Below free-shipping threshold after discount
  const res1 = calculateOrderTotals({
    items: [{ unitPricePaise: 99900, quantity: 1 }],
    discountPaise: 10000,
    settings,
  });
  assert.equal(res1.subtotalPaise, 99900);
  assert.equal(res1.discountPaise, 10000);
  assert.equal(res1.taxablePaise, 89900);
  assert.equal(res1.taxPaise, Math.round(89900 * 0.18));
  assert.equal(res1.shippingPaise, 9900);
  assert.equal(res1.totalPaise, 89900 + res1.taxPaise + 9900);

  // Above free-shipping threshold
  const res2 = calculateOrderTotals({
    items: [{ unitPricePaise: 149900, quantity: 1 }],
    discountPaise: 0,
    settings,
  });
  assert.equal(res2.shippingPaise, 0);
  assert.equal(res2.totalPaise, 149900 + Math.round(149900 * 0.18));
});

test('calculateCouponDiscountPaise enforces active, expiry, usageLimit, minOrder, and maxDiscount', () => {
  const activePercent = {
    code: 'WELCOME10',
    isActive: true,
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderPaise: 99900,
    maxDiscountPaise: 30000,
    usageLimit: 10,
    usageCount: 2,
    expiresAt: new Date(Date.now() + 86400000),
  };

  // Capped at maxDiscountPaise
  const capped = calculateCouponDiscountPaise({
    coupon: activePercent,
    subtotalPaise: 500000,
    eligibleSubtotalPaise: 500000,
  });
  assert.equal(capped.valid, true);
  assert.equal(capped.discountPaise, 30000);

  // Below minOrder
  const belowMin = calculateCouponDiscountPaise({
    coupon: activePercent,
    subtotalPaise: 50000,
    eligibleSubtotalPaise: 50000,
  });
  assert.equal(belowMin.valid, false);

  // Expired coupon
  const expired = calculateCouponDiscountPaise({
    coupon: { ...activePercent, expiresAt: new Date(Date.now() - 86400000) },
    subtotalPaise: 200000,
    eligibleSubtotalPaise: 200000,
  });
  assert.equal(expired.valid, false);

  // Usage limit exhausted
  const exhausted = calculateCouponDiscountPaise({
    coupon: { ...activePercent, usageCount: 10 },
    subtotalPaise: 200000,
    eligibleSubtotalPaise: 200000,
  });
  assert.equal(exhausted.valid, false);
});

test('verifyRazorpayPaymentSignature validates genuine HMAC and rejects tampered signatures', () => {
  const secret = 'test_secret_123';
  const orderId = 'order_ABC123';
  const paymentId = 'pay_XYZ789';
  const validSig = crypto
    .createHmac('sha256', secret)
    .update(`${orderId}|${paymentId}`)
    .digest('hex');

  assert.equal(
    verifyRazorpayPaymentSignature({ orderId, paymentId, signature: validSig, secret }),
    true
  );
  assert.equal(
    verifyRazorpayPaymentSignature({ orderId, paymentId, signature: '0'.repeat(64), secret }),
    false
  );
  assert.equal(
    verifyRazorpayPaymentSignature({ orderId, paymentId: 'pay_TAMPERED', signature: validSig, secret }),
    false
  );
});

test('verifyRazorpayWebhookSignature validates raw request body HMAC', () => {
  const secret = 'webhook_secret_456';
  const rawBody = Buffer.from(JSON.stringify({ event: 'payment.captured', id: 'evt_1' }));
  const validSig = crypto.createHmac('sha256', secret).update(rawBody).digest('hex');

  assert.equal(
    verifyRazorpayWebhookSignature({ rawBody, signature: validSig, secret }),
    true
  );
  assert.equal(
    verifyRazorpayWebhookSignature({
      rawBody: Buffer.from('{"event":"payment.captured","id":"evt_2"}'),
      signature: validSig,
      secret,
    }),
    false
  );
});

test('Zod schemas validate Indian address fields, phone numbers, PIN codes, and coupon input', () => {
  const goodAddr = addressSchema.safeParse({
    fullName: 'Aarav Mehta',
    phone: '9820011223',
    email: 'aarav@example.com',
    houseNo: '12B',
    street: 'MG Road',
    area: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '560038',
    landmark: 'Metro Station',
  });
  assert.equal(goodAddr.success, true);

  const badPincode = addressSchema.safeParse({
    fullName: 'Aarav Mehta',
    phone: '9820011223',
    houseNo: '12B',
    street: 'MG Road',
    area: 'Indiranagar',
    city: 'Bengaluru',
    state: 'Karnataka',
    pincode: '00123',
  });
  assert.equal(badPincode.success, false);

  const badUser = registerSchema.safeParse({
    name: 'A',
    email: 'not-an-email',
    password: 'short',
  });
  assert.equal(badUser.success, false);
  assert.equal(newPasswordSchema.safeParse('correct horse').success, true);
  assert.equal(newPasswordSchema.safeParse('short-pass').success, false);
  assert.equal(newPasswordSchema.safeParse('a'.repeat(73)).success, false);
  assert.equal(newPasswordSchema.safeParse('é'.repeat(36)).success, true);
  assert.equal(
    registerSchema.safeParse({
      name: 'Aarav Mehta',
      email: 'aarav@example.com',
      password: 'correct horse',
    }).success,
    true
  );
  assert.equal(
    loginSchema.safeParse({
      email: 'aarav@example.com',
      password: 'old-pass',
    }).success,
    true
  );

  const coupon = adminCouponSchema.safeParse({
    code: 'welcome10',
    title: 'Welcome Offer',
    discountType: 'PERCENTAGE',
    discountValue: 10,
    minOrderPaise: 99900,
  });
  assert.equal(coupon.success, true);
  assert.equal(coupon.data.code, 'WELCOME10');
});

test('csvEscape properly quotes values with commas and quotes', () => {
  assert.equal(csvEscape('simple'), 'simple');
  assert.equal(csvEscape('a,b'), '"a,b"');
  assert.equal(csvEscape('say "hi"'), '"say ""hi"""');
});
