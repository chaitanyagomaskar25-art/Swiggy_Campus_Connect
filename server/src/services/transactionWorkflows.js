import {
  CampusPool,
  CampusRunner,
  CompensationRecord,
  DeliveryAssignment,
  FoodItem,
  Order,
  OrderItem,
  Payment,
  PoolParticipant,
  RunnerEarning,
  SupportTicket,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';

const sessionOpt = (session) => (session ? { session } : {});

/**
 * 1. Transactional Pool Checkout with Historical Price Snapshots
 */
export const checkoutPoolInTransaction = async ({ poolId, hostUserId, participantItems }) =>
  runInTransaction(async (session) => {
    const opts = sessionOpt(session);
    const pool = await CampusPool.findOneAndUpdate(
      { _id: poolId, hostUserId, status: 'OPEN' },
      { $set: { status: 'LOCKED', lockedAt: new Date() } },
      { new: true, ...opts }
    );
    if (!pool) {
      throw new ApiError(409, 'Pool is not open or you are not the host');
    }

    const host = await User.findById(hostUserId, null, opts);
    if (!host) throw new ApiError(404, 'Host user not found');

    const foodIds = participantItems.map((i) => i.foodItemId);
    const foods = await FoodItem.find({ _id: { $in: foodIds } }, null, opts);
    const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

    let subtotal = 0;
    const orderItemDocs = [];
    for (const entry of participantItems) {
      const food = foodMap.get(entry.foodItemId.toString());
      if (!food) throw new ApiError(404, `FoodItem ${entry.foodItemId} not found`);
      const lineTotal = food.price * entry.qty;
      subtotal += lineTotal;
      orderItemDocs.push({
        userId: entry.userId,
        foodItemId: food._id,
        itemNameSnapshot: food.name,
        unitPriceSnapshot: food.price,
        quantity: entry.qty,
        lineTotal,
      });
    }

    const totalAmount = subtotal + pool.deliveryFee;
    const orderNumber = `ORD-${Date.now().toString().slice(-6)}`;
    const [order] = await Order.create(
      [
        {
          orderNumber,
          userId: hostUserId,
          collegeId: pool.collegeId,
          hostelId: pool.hostelId,
          roomNumber: host.roomNumber,
          restaurantId: pool.restaurantId,
          poolId: pool._id,
          sourceType: 'CAMPUS_POOL',
          subtotal,
          deliveryFee: pool.deliveryFee,
          totalAmount,
          paymentStatus: 'PENDING',
          status: 'PLACED',
          promisedETA: new Date(Date.now() + 35 * 60 * 1000),
        },
      ],
      opts
    );

    await OrderItem.insertMany(
      orderItemDocs.map((item) => ({ ...item, orderId: order._id })),
      opts
    );

    pool.status = 'ORDERED';
    pool.subtotal = subtotal;
    await pool.save(opts);

    return order;
  });

/**
 * 2. Transactional Split Payment for Pool / Order
 */
export const processSplitPaymentInTransaction = async ({
  userId,
  poolId = null,
  orderId = null,
  amount,
  method = 'SWIGGY_MONEY',
  idempotencyKey,
}) =>
  runInTransaction(async (session) => {
    const opts = sessionOpt(session);
    if (idempotencyKey) {
      const existing = await Payment.findOne({ idempotencyKey }, null, opts);
      if (existing) return existing;
    }

    if (method === 'SWIGGY_MONEY') {
      const updatedUser = await User.findOneAndUpdate(
        { _id: userId, walletBalance: { $gte: amount } },
        { $inc: { walletBalance: -amount } },
        { new: true, ...opts }
      );
      if (!updatedUser) {
        throw new ApiError(400, 'Insufficient Swiggy Money balance');
      }
    }

    const [payment] = await Payment.create(
      [
        {
          userId,
          poolId,
          orderId,
          amount,
          method,
          purpose: poolId ? 'SPLIT_PAYMENT' : 'ORDER_PAYMENT',
          status: 'SUCCESS',
          idempotencyKey,
        },
      ],
      opts
    );

    if (poolId) {
      await PoolParticipant.findOneAndUpdate(
        { poolId, userId },
        { $set: { paymentStatus: 'PAID' } },
        opts
      );
    }

    return payment;
  });

/**
 * 3. Transactional Runner Earnings Payout on Delivery Completion
 */
export const creditRunnerEarningInTransaction = async ({ assignmentId }) =>
  runInTransaction(async (session) => {
    const opts = sessionOpt(session);
    const assignment = await DeliveryAssignment.findOneAndUpdate(
      { _id: assignmentId, status: { $ne: 'DELIVERED' } },
      { $set: { status: 'DELIVERED', deliveredAt: new Date() } },
      { new: true, ...opts }
    );
    if (!assignment) {
      throw new ApiError(409, 'Delivery assignment not found or already delivered');
    }

    const runner = await CampusRunner.findByIdAndUpdate(
      assignment.runnerId,
      { $inc: { totalDeliveries: 1 } },
      { new: true, ...opts }
    );
    if (!runner) throw new ApiError(404, 'Campus runner not found');

    const [earning] = await RunnerEarning.create(
      [
        {
          runnerId: runner._id,
          assignmentId: assignment._id,
          orderId: assignment.orderId,
          amount: assignment.payoutAmount,
          status: 'CREDITED',
          creditedAt: new Date(),
        },
      ],
      opts
    );

    await User.findByIdAndUpdate(
      runner.userId,
      { $inc: { walletBalance: assignment.payoutAmount } },
      opts
    );

    await Order.findByIdAndUpdate(
      assignment.orderId,
      { $set: { status: 'DELIVERED', actualDeliveredAt: new Date() } },
      opts
    );

    return earning;
  });

/**
 * 4. Transactional DelayShield Compensation Payout
 */
export const issueCompensationInTransaction = async ({
  ticketId,
  actorId,
  compensationType,
  amount,
  note = '',
  idempotencyKey,
}) =>
  runInTransaction(async (session) => {
    const opts = sessionOpt(session);
    const ticket = await SupportTicket.findById(ticketId, null, opts);
    if (!ticket) throw new ApiError(404, 'Support ticket not found');

    const status = compensationType === 'NONE' ? 'REJECTED' : 'CREDITED';
    const [comp] = await CompensationRecord.create(
      [
        {
          ticketId: ticket._id,
          orderId: ticket.orderId,
          userId: ticket.userId,
          compensationType,
          amount,
          status,
          idempotencyKey,
          auditHistory: [
            {
              action: status === 'CREDITED' ? 'COMPENSATION_CREDITED' : 'CLAIM_REJECTED',
              actorId,
              note,
              timestamp: new Date(),
            },
          ],
        },
      ],
      opts
    );

    if (status === 'CREDITED' && amount > 0 && ['SWIGGY_MONEY', 'FEE_REFUND'].includes(compensationType)) {
      await User.findByIdAndUpdate(ticket.userId, { $inc: { walletBalance: amount } }, opts);
    }

    ticket.status = status === 'CREDITED' ? 'RESOLVED' : 'REJECTED';
    ticket.reviewedBy = actorId;
    ticket.resolutionNote = note;
    await ticket.save(opts);

    return comp;
  });
