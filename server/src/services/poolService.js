import crypto from 'crypto';
import {
  CampusConfiguration,
  CampusPool,
  FoodItem,
  Hostel,
  Order,
  OrderItem,
  Payment,
  PoolParticipant,
  Restaurant,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';
import { emitToPoolRoom } from './socketService.js';

const generatePoolCode = () => `POOL-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

export const computeDeliveryTier = ({
  subtotal,
  participantCount,
  distinctRoomCount,
  baseDeliveryFee = 40,
}) => {
  if (subtotal >= 500 && (participantCount >= 4 || distinctRoomCount >= 3)) {
    return { deliveryFee: 0, deliveryTierLabel: 'FREE_EXTERNAL_DELIVERY' };
  }
  if (subtotal >= 299 && participantCount >= 3) {
    return {
      deliveryFee: Math.round(baseDeliveryFee * 0.5),
      deliveryTierLabel: 'HALF_OFF_DELIVERY',
    };
  }
  return { deliveryFee: baseDeliveryFee, deliveryTierLabel: 'STANDARD' };
};

export const recalculatePoolTotals = async (poolId, session = null) => {
  const opts = session ? { session } : {};
  const pool = await CampusPool.findById(poolId, null, opts);
  if (!pool) throw new ApiError(404, 'Campus pool not found');

  const [config, participants] = await Promise.all([
    CampusConfiguration.findOne({ collegeId: pool.collegeId }, null, opts),
    PoolParticipant.find({ poolId: pool._id }, null, opts),
  ]);

  const allFoodIds = participants.flatMap((p) => (p.items || []).map((i) => i.foodItemId));
  const foods = await FoodItem.find({ _id: { $in: allFoodIds } }, null, opts);
  const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

  let subtotal = 0;
  for (const p of participants) {
    const share = (p.items || []).reduce((sum, entry) => {
      const food = foodMap.get(entry.foodItemId.toString());
      return sum + (food ? food.price * entry.qty : 0);
    }, 0);
    p.shareAmount = share;
    subtotal += share;
  }

  const distinctRooms = new Set(
    participants.map((p) => (p.roomNumber || '').trim()).filter(Boolean)
  );
  const baseDeliveryFee = config?.baseDeliveryFee ?? 40;
  const { deliveryFee, deliveryTierLabel } = computeDeliveryTier({
    subtotal,
    participantCount: participants.length,
    distinctRoomCount: distinctRooms.size,
    baseDeliveryFee,
  });

  const activeCount = Math.max(1, participants.length);
  const deliveryFeeShare = Math.round((deliveryFee / activeCount) * 100) / 100;
  const effectiveCoupon = Math.min(pool.couponDiscount || 0, subtotal);

  let gstTotal = 0;
  for (const p of participants) {
    const gstShare = Math.round(p.shareAmount * 0.05);
    const couponShare =
      subtotal > 0 ? Math.round((p.shareAmount / subtotal) * effectiveCoupon) : 0;
    p.gstShare = gstShare;
    p.couponShare = couponShare;
    p.deliveryFeeShare = deliveryFeeShare;
    p.payableAmount = Math.max(
      0,
      Math.round((p.shareAmount + gstShare - couponShare + deliveryFeeShare) * 100) / 100
    );
    gstTotal += gstShare;
    await p.save(opts);
  }

  pool.subtotal = subtotal;
  pool.gstTotal = gstTotal;
  pool.deliveryFee = deliveryFee;
  pool.deliveryTierLabel = deliveryTierLabel;
  await pool.save(opts);

  return pool;
};

const syncPoolLifecycle = async (pool) => {
  const now = new Date();
  if (pool.status === 'OPEN' && pool.expiresAt <= now) {
    pool.status = 'PAYMENT_WINDOW';
    pool.paymentWindowExpiresAt = new Date(pool.expiresAt.getTime() + 3 * 60 * 1000);
    await pool.save();
  }
  if (
    pool.status === 'PAYMENT_WINDOW' &&
    pool.paymentWindowExpiresAt &&
    pool.paymentWindowExpiresAt <= now
  ) {
    // Auto-cleanup unpaid participants once 3-minute payment window expires
    await PoolParticipant.deleteMany({ poolId: pool._id, paymentStatus: { $ne: 'PAID' } });
    await recalculatePoolTotals(pool._id);
  }
  return pool;
};

export const getPoolState = async (poolCode, requestingUser = null) => {
  let pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() })
    .populate('restaurantId', 'name cuisineTags rating prepTimeMinutes')
    .populate('hostelId', 'name code')
    .populate('hostUserId', 'name email');
  if (!pool) throw new ApiError(404, 'Campus pool not found');

  if (requestingUser && requestingUser.role !== 'ADMIN') {
    const userCollegeId = (requestingUser.collegeId?._id || requestingUser.collegeId)?.toString();
    if (userCollegeId && pool.collegeId.toString() !== userCollegeId) {
      throw new ApiError(403, 'Not authorized to access a pool from another college');
    }
  }

  pool = await syncPoolLifecycle(pool);

  const [participants, menu] = await Promise.all([
    PoolParticipant.find({ poolId: pool._id })
      .populate('userId', 'name email roomNumber')
      .populate('items.foodItemId', 'name price isVeg')
      .sort({ joinedAt: 1 }),
    FoodItem.find({ restaurantId: pool.restaurantId._id, isAvailable: true }).sort({ name: 1 }),
  ]);

  return { pool, participants, menu };
};

export const listPools = async (user, query = {}) => {
  const collegeId = user.collegeId?._id || user.collegeId;
  const filter = {
    collegeId,
    status: { $in: ['OPEN', 'PAYMENT_WINDOW'] },
  };
  if (query.hostelId) filter.hostelId = query.hostelId;

  const pools = await CampusPool.find(filter)
    .populate('restaurantId', 'name cuisineTags prepTimeMinutes')
    .populate('hostelId', 'name code')
    .populate('hostUserId', 'name')
    .sort({ createdAt: -1 });

  for (const p of pools) {
    await syncPoolLifecycle(p);
  }

  return CampusPool.find(filter)
    .populate('restaurantId', 'name cuisineTags prepTimeMinutes')
    .populate('hostelId', 'name code')
    .populate('hostUserId', 'name')
    .sort({ createdAt: -1 });
};

export const createPool = async (user, { restaurantId, hostelId, couponDiscount = 0 }) => {
  const collegeId = user.collegeId?._id || user.collegeId;
  const targetHostelId = hostelId || user.hostelId?._id || user.hostelId;

  const [restaurant, hostel, config] = await Promise.all([
    Restaurant.findOne({ _id: restaurantId, collegeId }),
    Hostel.findOne({ _id: targetHostelId, collegeId }),
    CampusConfiguration.findOne({ collegeId }),
  ]);
  if (!restaurant) throw new ApiError(404, 'Restaurant not found in your college');
  if (!hostel) throw new ApiError(404, 'Hostel not found in your college');

  const poolWindowMins = config?.poolWindowMinutes ?? 15;
  const poolCode = generatePoolCode();
  const expiresAt = new Date(Date.now() + poolWindowMins * 60 * 1000);

  const pool = await CampusPool.create({
    poolCode,
    collegeId,
    hostelId: targetHostelId,
    restaurantId,
    hostUserId: user._id,
    status: 'OPEN',
    couponDiscount: Math.max(0, Number(couponDiscount) || 0),
    deliveryFee: config?.baseDeliveryFee ?? 40,
    runnerFee: config?.runnerMaxPayout
      ? Math.round((config.runnerMinPayout + config.runnerMaxPayout) / 2)
      : 18,
    expiresAt,
  });

  await PoolParticipant.create({
    poolId: pool._id,
    userId: user._id,
    roomNumber: user.roomNumber || '',
    items: [],
    paymentStatus: 'PENDING',
  });

  await recalculatePoolTotals(pool._id);
  return getPoolState(pool.poolCode);
};

export const joinPool = async (poolCode, user) => {
  let pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  const userCollegeId = (user.collegeId?._id || user.collegeId)?.toString();
  if (user.role !== 'ADMIN' && userCollegeId && pool.collegeId.toString() !== userCollegeId) {
    throw new ApiError(403, 'Cannot join a pool from another college');
  }
  pool = await syncPoolLifecycle(pool);

  if (pool.status !== 'OPEN') {
    throw new ApiError(409, `Cannot join pool in ${pool.status} state`);
  }

  const existing = await PoolParticipant.findOne({ poolId: pool._id, userId: user._id });
  if (!existing) {
    await PoolParticipant.create({
      poolId: pool._id,
      userId: user._id,
      roomNumber: user.roomNumber || '',
      items: [],
      paymentStatus: 'PENDING',
    });
    await recalculatePoolTotals(pool._id);
    emitToPoolRoom(pool.poolCode, 'pool:updated', { poolCode: pool.poolCode });
  }

  return getPoolState(pool.poolCode);
};

export const updateSubCart = async (poolCode, user, { items = [] }) => {
  let pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  pool = await syncPoolLifecycle(pool);

  if (pool.status !== 'OPEN') {
    throw new ApiError(409, 'Sub-carts can only be edited while the pool is OPEN');
  }

  const participant = await PoolParticipant.findOne({ poolId: pool._id, userId: user._id });
  if (!participant) throw new ApiError(403, 'Join the pool before updating your sub-cart');

  participant.items = items
    .filter((i) => i.foodItemId && Number(i.qty) > 0)
    .map((i) => ({ foodItemId: i.foodItemId, qty: Number(i.qty) }));
  await participant.save();

  await recalculatePoolTotals(pool._id);
  emitToPoolRoom(pool.poolCode, 'pool:updated', { poolCode: pool.poolCode });
  return getPoolState(pool.poolCode);
};

export const payParticipantShare = async (poolCode, user) => {
  let pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  pool = await syncPoolLifecycle(pool);

  if (!['OPEN', 'PAYMENT_WINDOW'].includes(pool.status)) {
    throw new ApiError(409, `Payments are closed for pool in ${pool.status} state`);
  }

  const participant = await PoolParticipant.findOne({ poolId: pool._id, userId: user._id });
  if (!participant) throw new ApiError(403, 'Not a participant in this pool');
  if (participant.paymentStatus === 'PAID') {
    return getPoolState(pool.poolCode);
  }

  await runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const updatedUser = await User.findOneAndUpdate(
      { _id: user._id, walletBalance: { $gte: participant.payableAmount } },
      { $inc: { walletBalance: -participant.payableAmount } },
      { new: true, ...opts }
    );
    if (!updatedUser) throw new ApiError(400, 'Insufficient Swiggy Money balance');

    await Payment.create(
      [
        {
          userId: user._id,
          poolId: pool._id,
          amount: participant.payableAmount,
          method: 'SWIGGY_MONEY',
          purpose: 'SPLIT_PAYMENT',
          status: 'SUCCESS',
          idempotencyKey: `pool-${pool._id}-${user._id}`,
        },
      ],
      opts
    );

    participant.paymentStatus = 'PAID';
    await participant.save(opts);
  });

  emitToPoolRoom(pool.poolCode, 'pool:updated', { poolCode: pool.poolCode });
  return getPoolState(pool.poolCode);
};

export const extendPoolOnce = async (poolCode, user) => {
  const pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  if (pool.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can extend the pool');
  }
  if (pool.hasExtended) {
    throw new ApiError(409, 'Pool can only be extended once (5 minutes)');
  }
  if (!['OPEN', 'PAYMENT_WINDOW'].includes(pool.status)) {
    throw new ApiError(409, 'Cannot extend a closed or ordered pool');
  }

  const baseTime = pool.expiresAt > new Date() ? pool.expiresAt.getTime() : Date.now();
  pool.expiresAt = new Date(baseTime + 5 * 60 * 1000);
  pool.paymentWindowExpiresAt = null;
  pool.status = 'OPEN';
  pool.hasExtended = true;
  await pool.save();

  emitToPoolRoom(pool.poolCode, 'pool:updated', { poolCode: pool.poolCode });
  return getPoolState(pool.poolCode);
};

export const removeUnpaidAndRecalculate = async (poolCode, user) => {
  const pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  if (pool.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can finalize unpaid participants');
  }

  await PoolParticipant.deleteMany({ poolId: pool._id, paymentStatus: { $ne: 'PAID' } });
  await recalculatePoolTotals(pool._id);
  emitToPoolRoom(pool.poolCode, 'pool:updated', { poolCode: pool.poolCode });
  return getPoolState(pool.poolCode);
};

export const convertToSoloOrder = async (poolCode, user) => {
  const pool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!pool) throw new ApiError(404, 'Campus pool not found');
  if (pool.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can convert this pool to a solo order');
  }

  const locked = await CampusPool.findOneAndUpdate(
    { _id: pool._id, status: { $in: ['OPEN', 'PAYMENT_WINDOW'] } },
    { $set: { status: 'LOCKED', lockedAt: new Date() } },
    { new: true }
  );
  if (!locked) throw new ApiError(409, 'Pool is already locked or ordered');

  try {
    const order = await runInTransaction(async (session) => {
      const opts = session ? { session } : {};
      const hostParticipant = await PoolParticipant.findOne(
        { poolId: locked._id, userId: user._id },
        null,
        opts
      );
      if (!hostParticipant || hostParticipant.items.length === 0) {
        throw new ApiError(400, 'Add at least one item to your sub-cart before converting to solo order');
      }

      const foodIds = hostParticipant.items.map((i) => i.foodItemId);
      const foods = await FoodItem.find({ _id: { $in: foodIds } }, null, opts);
      const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

      let subtotal = 0;
      const orderItems = [];
      for (const entry of hostParticipant.items) {
        const food = foodMap.get(entry.foodItemId.toString());
        if (!food) continue;
        const lineTotal = food.price * entry.qty;
        subtotal += lineTotal;
        orderItems.push({
          userId: user._id,
          foodItemId: food._id,
          itemNameSnapshot: food.name,
          unitPriceSnapshot: food.price,
          quantity: entry.qty,
          lineTotal,
        });
      }

      const deliveryFee = subtotal >= 500 ? 0 : 40;
      const totalAmount = subtotal + Math.round(subtotal * 0.05) + deliveryFee;

      const [created] = await Order.create(
        [
          {
            orderNumber: `ORD-SOLO-${Date.now().toString().slice(-6)}`,
            userId: user._id,
            collegeId: locked.collegeId,
            hostelId: locked.hostelId,
            roomNumber: user.roomNumber || '',
            restaurantId: locked.restaurantId,
            poolId: locked._id,
            sourceType: 'DIRECT',
            subtotal,
            deliveryFee,
            totalAmount,
            paymentStatus: 'PAID',
            status: 'PLACED',
            promisedETA: new Date(Date.now() + 35 * 60 * 1000),
          },
        ],
        opts
      );

      await OrderItem.insertMany(
        orderItems.map((oi) => ({ ...oi, orderId: created._id })),
        opts
      );

      locked.status = 'CONVERTED_SOLO';
      locked.convertedOrderId = created._id;
      await locked.save(opts);
      return created;
    });

    emitToPoolRoom(locked.poolCode, 'pool:ordered', {
      poolCode: locked.poolCode,
      orderNumber: order.orderNumber,
    });
    return { order, poolCode: locked.poolCode };
  } catch (err) {
    await CampusPool.findByIdAndUpdate(locked._id, { $set: { status: pool.status } });
    throw err;
  }
};

export const checkoutPool = async (poolCode, user) => {
  const existingPool = await CampusPool.findOne({ poolCode: poolCode.toUpperCase() });
  if (!existingPool) throw new ApiError(404, 'Campus pool not found');
  if (existingPool.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can confirm & checkout the pool');
  }

  const locked = await CampusPool.findOneAndUpdate(
    { _id: existingPool._id, status: { $in: ['OPEN', 'PAYMENT_WINDOW'] } },
    { $set: { status: 'LOCKED', lockedAt: new Date() } },
    { new: true }
  );
  if (!locked) throw new ApiError(409, 'Pool is already locked or ordered');
  emitToPoolRoom(locked.poolCode, 'pool:locked', { poolCode: locked.poolCode });

  try {
    const order = await runInTransaction(async (session) => {
      const opts = session ? { session } : {};
      // Remove unpaid participants if in payment window
      if (existingPool.status === 'PAYMENT_WINDOW') {
        await PoolParticipant.deleteMany(
          { poolId: locked._id, paymentStatus: { $ne: 'PAID' } },
          opts
        );
        await recalculatePoolTotals(locked._id, session);
      }

      const freshPool = await CampusPool.findById(locked._id, null, opts);
      const participants = await PoolParticipant.find({ poolId: locked._id }, null, opts);
      const allItems = participants.flatMap((p) =>
        (p.items || []).map((i) => ({ userId: p.userId, foodItemId: i.foodItemId, qty: i.qty }))
      );
      if (allItems.length === 0) {
        throw new ApiError(400, 'Pool has no items to order');
      }

      const foods = await FoodItem.find(
        { _id: { $in: allItems.map((i) => i.foodItemId) } },
        null,
        opts
      );
      const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

      const orderItems = allItems.map((entry) => {
        const food = foodMap.get(entry.foodItemId.toString());
        return {
          userId: entry.userId,
          foodItemId: food._id,
          itemNameSnapshot: food.name,
          unitPriceSnapshot: food.price,
          quantity: entry.qty,
          lineTotal: food.price * entry.qty,
        };
      });

      const totalAmount = Math.max(
        1,
        freshPool.subtotal + freshPool.gstTotal - (freshPool.couponDiscount || 0) + freshPool.deliveryFee
      );

      const [created] = await Order.create(
        [
          {
            orderNumber: `ORD-PL-${Date.now().toString().slice(-6)}`,
            userId: user._id,
            collegeId: freshPool.collegeId,
            hostelId: freshPool.hostelId,
            roomNumber: user.roomNumber || '',
            restaurantId: freshPool.restaurantId,
            poolId: freshPool._id,
            sourceType: 'CAMPUS_POOL',
            subtotal: freshPool.subtotal,
            deliveryFee: freshPool.deliveryFee,
            totalAmount,
            paymentStatus: 'PAID',
            status: 'PLACED',
            promisedETA: new Date(Date.now() + 35 * 60 * 1000),
          },
        ],
        opts
      );

      await OrderItem.insertMany(
        orderItems.map((oi) => ({ ...oi, orderId: created._id })),
        opts
      );

      freshPool.status = 'ORDERED';
      freshPool.convertedOrderId = created._id;
      await freshPool.save(opts);
      return created;
    });

    emitToPoolRoom(locked.poolCode, 'pool:ordered', {
      poolCode: locked.poolCode,
      orderNumber: order.orderNumber,
    });
    return { order, poolCode: locked.poolCode };
  } catch (err) {
    await CampusPool.findByIdAndUpdate(locked._id, { $set: { status: existingPool.status } });
    throw err;
  }
};
