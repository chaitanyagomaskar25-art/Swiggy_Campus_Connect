import crypto from 'crypto';
import Razorpay from 'razorpay';
import env from '../config/env.js';
import { Order, Payment, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';

export const isRazorpayConfigured = () =>
  Boolean(env.razorpay.keyId && env.razorpay.keySecret);

export const getPaymentConfig = () => ({
  configured: isRazorpayConfigured(),
  mode: isRazorpayConfigured() ? 'razorpay_test' : 'razorpay_test_simulated',
  keyId: env.razorpay.keyId || 'rzp_test_demo_campus_connect',
  currency: 'INR',
});

export const createRazorpayOrder = async (
  user,
  { amount, purpose = 'WALLET_TOPUP', orderId = null }
) => {
  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 1) {
    throw new ApiError(400, 'Amount must be at least ₹1');
  }

  if (orderId) {
    const order = await Order.findById(orderId);
    if (!order) throw new ApiError(404, 'Order not found');
    if (order.userId.toString() !== user._id.toString() && user.role !== 'ADMIN') {
      throw new ApiError(403, 'Not authorized to pay for this order');
    }
  }

  const amountInPaise = Math.round(numericAmount * 100);
  const receipt = `scc_${purpose.toLowerCase()}_${Date.now().toString(36)}`;

  if (isRazorpayConfigured()) {
    const client = new Razorpay({
      key_id: env.razorpay.keyId,
      key_secret: env.razorpay.keySecret,
    });
    const razorpayOrder = await client.orders.create({
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      notes: { userId: user._id.toString(), purpose, orderId: orderId || '' },
    });
    return { razorpayOrder, keyId: env.razorpay.keyId, mode: 'razorpay_test' };
  }

  return {
    razorpayOrder: {
      id: `order_test_${crypto.randomBytes(8).toString('hex')}`,
      entity: 'order',
      amount: amountInPaise,
      currency: 'INR',
      receipt,
      status: 'created',
      simulated: true,
    },
    keyId: 'rzp_test_demo_campus_connect',
    mode: 'razorpay_test_simulated',
  };
};

export const verifyRazorpayPayment = async (
  user,
  {
    razorpay_order_id,
    razorpay_payment_id,
    razorpay_signature,
    amount,
    purpose = 'WALLET_TOPUP',
    orderId = null,
    idempotencyKey = null,
  }
) => {
  if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
    throw new ApiError(
      400,
      'razorpay_order_id, razorpay_payment_id and razorpay_signature are required'
    );
  }

  const numericAmount = Number(amount);
  if (!Number.isFinite(numericAmount) || numericAmount < 1) {
    throw new ApiError(400, 'Valid payment amount is required');
  }

  const dedupeKey = idempotencyKey || razorpay_payment_id;
  const existing = await Payment.findOne({ idempotencyKey: dedupeKey });
  if (existing) {
    const freshUser = await User.findById(user._id).select('walletBalance');
    return {
      payment: existing,
      walletBalance: freshUser?.walletBalance ?? user.walletBalance,
      idempotent: true,
    };
  }

  const hmacSecret = isRazorpayConfigured()
    ? env.razorpay.keySecret
    : 'rzp_test_demo_secret';
  const expectedSignature = crypto
    .createHmac('sha256', hmacSecret)
    .update(`${razorpay_order_id}|${razorpay_payment_id}`)
    .digest('hex');

  const isSimulatedFallback =
    !isRazorpayConfigured() &&
    razorpay_order_id.startsWith('order_test_') &&
    (razorpay_signature === expectedSignature || razorpay_signature === 'simulated_test_signature');

  if (expectedSignature !== razorpay_signature && !isSimulatedFallback) {
    throw new ApiError(400, 'Invalid Razorpay HMAC payment signature');
  }

  return runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    let walletBalance = user.walletBalance;

    if (purpose === 'WALLET_TOPUP') {
      const updatedUser = await User.findByIdAndUpdate(
        user._id,
        { $inc: { walletBalance: numericAmount } },
        { new: true, ...opts }
      );
      walletBalance = updatedUser.walletBalance;
    } else if (purpose === 'ORDER_PAYMENT' && orderId) {
      const order = await Order.findById(orderId, null, opts);
      if (!order) throw new ApiError(404, 'Order not found');
      if (order.userId.toString() !== user._id.toString() && user.role !== 'ADMIN') {
        throw new ApiError(403, 'Not authorized to verify payment for this order');
      }
      order.paymentStatus = 'PAID';
      await order.save(opts);
    }

    const [payment] = await Payment.create(
      [
        {
          userId: user._id,
          orderId: orderId || null,
          amount: numericAmount,
          method: 'RAZORPAY_TEST',
          purpose,
          status: 'SUCCESS',
          gatewayOrderId: razorpay_order_id,
          gatewayPaymentId: razorpay_payment_id,
          idempotencyKey: dedupeKey,
        },
      ],
      opts
    );

    return { payment, walletBalance, idempotent: false };
  });
};

export const getWalletLedger = async (userId) => {
  const [user, payments] = await Promise.all([
    User.findById(userId).select('walletBalance'),
    Payment.find({ userId })
      .populate('orderId', 'orderNumber sourceType status')
      .sort({ createdAt: -1 })
      .limit(30),
  ]);

  return {
    walletBalance: user?.walletBalance ?? 0,
    payments,
  };
};
