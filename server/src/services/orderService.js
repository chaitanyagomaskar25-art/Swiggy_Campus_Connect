import { Cart, Order, OrderItem, Payment, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';
import { calculateCartPricing } from './cartService.js';
import { createAssignmentForGateOrder } from './runnerService.js';
import { emitOrderStatus } from './socketService.js';

export const ORDER_STATUS_STEPS = [
  'PLACED',
  'PREPARING',
  'PARTNER_EN_ROUTE',
  'AT_CAMPUS_GATE',
  'COLLECTED_BY_RUNNER',
  'OUT_FOR_HOSTEL',
  'DELIVERED',
];

export const VALID_TRANSITIONS = {
  PLACED: ['PREPARING', 'CANCELLED'],
  PREPARING: ['PARTNER_EN_ROUTE', 'CANCELLED'],
  PARTNER_EN_ROUTE: ['AT_CAMPUS_GATE'],
  AT_CAMPUS_GATE: ['COLLECTED_BY_RUNNER'],
  COLLECTED_BY_RUNNER: ['OUT_FOR_HOSTEL'],
  OUT_FOR_HOSTEL: ['DELIVERED'],
  DELIVERED: [],
  CANCELLED: [],
};

export const placeSoloOrder = async (
  user,
  { paymentMethod = 'SWIGGY_MONEY', idempotencyKey = null }
) => {
  if (!['SWIGGY_MONEY', 'RAZORPAY_TEST'].includes(paymentMethod)) {
    throw new ApiError(400, 'paymentMethod must be SWIGGY_MONEY or RAZORPAY_TEST');
  }

  return runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const cart = await Cart.findOne({ userId: user._id }, null, opts).populate(
      'items.foodItemId',
      'name price isAvailable restaurantId'
    );
    if (!cart || cart.items.length === 0) {
      throw new ApiError(400, 'Your cart is empty');
    }

    const validItems = cart.items.filter((i) => i.foodItemId && i.foodItemId.isAvailable);
    if (validItems.length === 0) {
      throw new ApiError(400, 'No available items in cart');
    }

    const pricing = calculateCartPricing(validItems);
    const isWallet = paymentMethod === 'SWIGGY_MONEY';

    if (isWallet) {
      const debited = await User.findOneAndUpdate(
        { _id: user._id, walletBalance: { $gte: pricing.totalAmount } },
        { $inc: { walletBalance: -pricing.totalAmount } },
        { new: true, ...opts }
      );
      if (!debited) throw new ApiError(400, 'Insufficient Swiggy Money balance');
    }

    const [order] = await Order.create(
      [
        {
          orderNumber: `ORD-SL-${Date.now().toString().slice(-6)}`,
          userId: user._id,
          collegeId: user.collegeId?._id || user.collegeId,
          hostelId: user.hostelId?._id || user.hostelId,
          roomNumber: user.roomNumber || '',
          restaurantId: cart.restaurantId,
          sourceType: 'SOLO',
          subtotal: pricing.subtotal,
          gstTotal: pricing.gst,
          packagingFee: pricing.packagingFee,
          deliveryFee: pricing.deliveryFee,
          totalAmount: pricing.totalAmount,
          paymentStatus: isWallet ? 'PAID' : 'PENDING',
          status: 'PLACED',
          promisedETA: new Date(Date.now() + 35 * 60 * 1000),
          timeline: [
            {
              status: 'PLACED',
              timestamp: new Date(),
              note: 'Order placed by student',
              actorRole: 'STUDENT',
            },
          ],
        },
      ],
      opts
    );

    await OrderItem.insertMany(
      validItems.map((entry) => ({
        orderId: order._id,
        userId: user._id,
        foodItemId: entry.foodItemId._id,
        itemNameSnapshot: entry.foodItemId.name,
        unitPriceSnapshot: entry.foodItemId.price,
        quantity: entry.qty,
        lineTotal: entry.foodItemId.price * entry.qty,
      })),
      opts
    );

    if (isWallet) {
      await Payment.create(
        [
          {
            userId: user._id,
            orderId: order._id,
            amount: pricing.totalAmount,
            method: 'SWIGGY_MONEY',
            purpose: 'ORDER_PAYMENT',
            status: 'SUCCESS',
            idempotencyKey: idempotencyKey || `solo-${order._id}`,
          },
        ],
        opts
      );
    }

    cart.items = [];
    cart.restaurantId = null;
    await cart.save(opts);

    return order;
  });
};

export const getMyOrders = async (userId, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const [orders, total] = await Promise.all([
    Order.find({ userId })
      .populate('restaurantId', 'name cuisineTags')
      .populate('hostelId', 'name code')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Order.countDocuments({ userId }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getOrderDetail = async (orderId, user) => {
  const order = await Order.findById(orderId)
    .populate('restaurantId', 'name cuisineTags')
    .populate('hostelId', 'name code')
    .populate('userId', 'name email');

  if (!order) throw new ApiError(404, 'Order not found');
  const ownerId = order.userId?._id?.toString() || order.userId?.toString();
  if (ownerId !== user._id.toString() && user.role !== 'ADMIN') {
    throw new ApiError(403, 'Not authorized to view this order');
  }

  const [items, payments] = await Promise.all([
    OrderItem.find({ orderId: order._id }),
    Payment.find({ orderId: order._id }).sort({ createdAt: -1 }),
  ]);

  return { order, items, payments };
};

export const cancelOrder = async (orderId, user, reason = 'Cancelled by student') => {
  const updated = await runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const order = await Order.findById(orderId, null, opts);
    if (!order) throw new ApiError(404, 'Order not found');

    if (order.userId.toString() !== user._id.toString() && user.role !== 'ADMIN') {
      throw new ApiError(403, 'Not authorized to cancel this order');
    }

    if (!['PLACED', 'PREPARING'].includes(order.status)) {
      throw new ApiError(
        409,
        `Cannot cancel order once it is in ${order.status} state`
      );
    }

    order.status = 'CANCELLED';
    order.timeline.push({
      status: 'CANCELLED',
      timestamp: new Date(),
      note: reason,
      actorRole: user.role,
    });

    if (order.paymentStatus === 'PAID') {
      await User.findByIdAndUpdate(
        order.userId,
        { $inc: { walletBalance: order.totalAmount } },
        opts
      );
      await Payment.create(
        [
          {
            userId: order.userId,
            orderId: order._id,
            amount: order.totalAmount,
            method: 'SWIGGY_MONEY',
            purpose: 'ORDER_PAYMENT',
            status: 'REFUNDED',
            idempotencyKey: `refund-${order._id}`,
          },
        ],
        opts
      );
      order.paymentStatus = 'REFUNDED';
    }

    await order.save(opts);
    return order;
  });

  emitOrderStatus(updated._id, updated.userId, {
    orderId: updated._id,
    orderNumber: updated.orderNumber,
    status: updated.status,
    paymentStatus: updated.paymentStatus,
    timeline: updated.timeline,
  });

  return updated;
};

export const simulateOrderStatus = async (
  orderId,
  nextStatus,
  note = 'Simulated partner/kitchen update'
) => {
  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  const allowed = VALID_TRANSITIONS[order.status] || [];
  if (!allowed.includes(nextStatus)) {
    throw new ApiError(
      400,
      `Invalid status transition from ${order.status} to ${nextStatus}. Allowed: ${allowed.join(', ') || 'none'}`
    );
  }

  order.status = nextStatus;
  if (nextStatus === 'DELIVERED') {
    order.actualDeliveredAt = new Date();
  }
  order.timeline.push({
    status: nextStatus,
    timestamp: new Date(),
    note,
    actorRole: 'ADMIN_SIMULATOR',
  });
  await order.save();

  if (nextStatus === 'AT_CAMPUS_GATE') {
    await createAssignmentForGateOrder(order);
  }

  emitOrderStatus(order._id, order.userId, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    timeline: order.timeline,
  });

  return order;
};
