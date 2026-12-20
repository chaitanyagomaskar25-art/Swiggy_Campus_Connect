import crypto from 'crypto';
import {
  CraveMatchParticipant,
  CraveMatchRoom,
  CraveMatchSwipe,
  FoodItem,
  Order,
  OrderItem,
  Payment,
  Restaurant,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';
import { emitToCraveRoom } from './socketService.js';

const MAX_PARTICIPANTS = 10;
const MIN_READY_TO_START = 2;

const generateRoomCode = () => `CM-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;

const getDeckForCollege = async (collegeId) => {
  const restaurants = await Restaurant.find({ collegeId, isOpen: true }).select('_id');
  const restaurantIds = restaurants.map((r) => r._id);
  return FoodItem.find({
    restaurantId: { $in: restaurantIds },
    isAvailable: true,
    dataCompleteness: 'VERIFIED',
  })
    .populate('restaurantId', 'name cuisineTags rating prepTimeMinutes')
    .sort({ price: 1, name: 1 })
    .limit(12);
};

const ensureRoomNotExpired = async (room) => {
  if (!room) throw new ApiError(404, 'Crave-Match room not found');
  if (room.status === 'EXPIRED' || (room.expiresAt && room.expiresAt < new Date() && room.status !== 'CONVERTED')) {
    if (room.status !== 'EXPIRED') {
      room.status = 'EXPIRED';
      await room.save();
    }
    throw new ApiError(410, 'This Crave-Match room has expired');
  }
  return room;
};

const computeSplitSummary = (participants, deckMap) => {
  const activeCount = Math.max(1, participants.length);
  let totalSubtotal = 0;

  const perParticipant = participants.map((p) => {
    const itemsTotal = (p.selectedItems || []).reduce((sum, entry) => {
      const food = deckMap.get(entry.foodItemId.toString());
      return sum + (food ? food.price * entry.qty : 0);
    }, 0);
    totalSubtotal += itemsTotal;
    return {
      userId: p.userId?._id || p.userId,
      name: p.userId?.name || 'Participant',
      isConfirmed: p.isConfirmed,
      itemsSubtotal: itemsTotal,
    };
  });

  const deliveryFee = totalSubtotal === 0 ? 0 : totalSubtotal >= 500 ? 0 : 40;
  const deliveryShare = Math.round((deliveryFee / activeCount) * 100) / 100;

  return {
    totalSubtotal,
    deliveryFee,
    totalAmount: totalSubtotal + deliveryFee,
    perParticipant: perParticipant.map((p) => ({
      ...p,
      deliveryShare: p.itemsSubtotal > 0 || deliveryFee > 0 ? deliveryShare : 0,
      totalShare: Math.round((p.itemsSubtotal + deliveryShare) * 100) / 100,
    })),
  };
};

export const buildRoomState = async (roomCode, currentUserId) => {
  const room = await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
    .populate('matchedFoodItemIds')
    .populate('hostUserId', 'name email');
  if (!room) throw new ApiError(404, 'Crave-Match room not found');

  if (room.expiresAt && room.expiresAt < new Date() && !['CONVERTED', 'EXPIRED'].includes(room.status)) {
    room.status = 'EXPIRED';
    await room.save();
  }

  const [participants, swipes, deck] = await Promise.all([
    CraveMatchParticipant.find({ roomId: room._id })
      .populate('userId', 'name email')
      .populate('selectedItems.foodItemId', 'name price restaurantId')
      .sort({ joinedAt: 1 }),
    CraveMatchSwipe.find({ roomId: room._id }),
    getDeckForCollege(room.collegeId),
  ]);

  const deckMap = new Map(deck.map((d) => [d._id.toString(), d]));
  const mySwipes = swipes.filter((s) => s.userId.toString() === currentUserId.toString());
  const swipedFoodIds = new Set(mySwipes.map((s) => s.foodItemId.toString()));

  return {
    room,
    participants,
    deck,
    mySwipedFoodIds: [...swipedFoodIds],
    swipeCountTotal: swipes.length,
    splitSummary: computeSplitSummary(participants, deckMap),
  };
};

export const createRoom = async (user) => {
  const roomCode = generateRoomCode();
  const expiresAt = new Date(Date.now() + 30 * 60 * 1000);

  const room = await CraveMatchRoom.create({
    roomCode,
    collegeId: user.collegeId?._id || user.collegeId,
    hostelId: user.hostelId?._id || user.hostelId,
    hostUserId: user._id,
    status: 'WAITING',
    expiresAt,
  });

  await CraveMatchParticipant.create({
    roomId: room._id,
    userId: user._id,
    role: 'HOST',
    isReady: true,
  });

  return buildRoomState(room.roomCode, user._id);
};

export const joinRoom = async (roomCode, user) => {
  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );

  const userCollegeId = (user.collegeId?._id || user.collegeId)?.toString();
  if (user.role !== 'ADMIN' && userCollegeId && room.collegeId.toString() !== userCollegeId) {
    throw new ApiError(403, 'Cannot join a Crave-Match room from another college');
  }

  if (room.status === 'CONVERTED') {
    throw new ApiError(409, 'This Crave-Match room has already checked out');
  }

  const existing = await CraveMatchParticipant.findOne({ roomId: room._id, userId: user._id });
  if (!existing) {
    const count = await CraveMatchParticipant.countDocuments({ roomId: room._id });
    if (count >= MAX_PARTICIPANTS) {
      throw new ApiError(409, `Room is full (maximum ${MAX_PARTICIPANTS} participants)`);
    }
    await CraveMatchParticipant.create({
      roomId: room._id,
      userId: user._id,
      role: 'MEMBER',
      isReady: false,
    });
  }

  const state = await buildRoomState(room.roomCode, user._id);
  emitToCraveRoom(room.roomCode, 'crave:participant_joined', {
    roomCode: room.roomCode,
    userId: user._id,
    name: user.name,
  });
  emitToCraveRoom(room.roomCode, 'crave_match:updated', { roomCode: room.roomCode });
  return state;
};

export const leaveRoom = async (roomCode, user) => {
  const room = await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() });
  if (!room) throw new ApiError(404, 'Room not found');

  await CraveMatchParticipant.deleteOne({ roomId: room._id, userId: user._id });
  const remaining = await CraveMatchParticipant.find({ roomId: room._id }).sort({ joinedAt: 1 });

  if (remaining.length === 0) {
    room.status = 'EXPIRED';
    await room.save();
  } else if (room.hostUserId.toString() === user._id.toString()) {
    const nextHost = remaining[0];
    nextHost.role = 'HOST';
    nextHost.isReady = true;
    await nextHost.save();
    room.hostUserId = nextHost.userId;
    await room.save();
  }

  emitToCraveRoom(room.roomCode, 'crave_match:updated', { roomCode: room.roomCode });
  return { left: true, roomCode: room.roomCode };
};

export const toggleReady = async (roomCode, user, isReady) => {
  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );
  const participant = await CraveMatchParticipant.findOneAndUpdate(
    { roomId: room._id, userId: user._id },
    { $set: { isReady: Boolean(isReady) } },
    { new: true }
  );
  if (!participant) throw new ApiError(403, 'Join the room first');

  emitToCraveRoom(room.roomCode, 'crave_match:updated', { roomCode: room.roomCode });
  return buildRoomState(room.roomCode, user._id);
};

export const startSwiping = async (roomCode, user) => {
  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );
  if (room.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can start the swipe session');
  }

  const readyCount = await CraveMatchParticipant.countDocuments({
    roomId: room._id,
    isReady: true,
  });
  if (readyCount < MIN_READY_TO_START) {
    throw new ApiError(
      400,
      `At least ${MIN_READY_TO_START} ready participants are required to start`
    );
  }

  room.status = 'SWIPING';
  await room.save();

  emitToCraveRoom(room.roomCode, 'crave_match:updated', { roomCode: room.roomCode });
  return buildRoomState(room.roomCode, user._id);
};

const evaluateMatches = async (room) => {
  const [participants, swipes, deck] = await Promise.all([
    CraveMatchParticipant.find({ roomId: room._id }),
    CraveMatchSwipe.find({ roomId: room._id }),
    getDeckForCollege(room.collegeId),
  ]);

  const pCount = Math.max(1, participants.length);
  const stats = new Map();

  for (const d of deck) {
    stats.set(d._id.toString(), { foodId: d._id, positive: 0, score: 0 });
  }

  for (const s of swipes) {
    const entry = stats.get(s.foodItemId.toString());
    if (!entry) continue;
    if (s.direction === 'LIKE') {
      entry.positive += 1;
      entry.score += 1;
    } else if (s.direction === 'SUPER_LIKE') {
      entry.positive += 1;
      entry.score += 2;
    }
  }

  const list = [...stats.values()];
  const unanimous = list.filter((e) => e.positive === pCount && pCount >= 2);
  if (unanimous.length > 0) {
    room.matchType = 'UNANIMOUS';
    room.matchedFoodItemIds = unanimous.sort((a, b) => b.score - a.score).map((e) => e.foodId);
    room.status = 'MATCHED';
    await room.save();
    return true;
  }

  const majority60 = list.filter((e) => e.positive / pCount >= 0.6);
  if (majority60.length > 0) {
    room.matchType = 'MAJORITY_60';
    room.matchedFoodItemIds = majority60.sort((a, b) => b.score - a.score).map((e) => e.foodId);
    room.status = 'MATCHED';
    await room.save();
    return true;
  }

  const allSwipedCount = swipes.length;
  if (allSwipedCount >= pCount * deck.length && deck.length > 0) {
    const top3 = list
      .filter((e) => e.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 3)
      .map((e) => e.foodId);

    room.matchType = 'TIE_BREAKER_TOP3';
    room.matchedFoodItemIds = top3.length > 0 ? top3 : deck.slice(0, 3).map((d) => d._id);
    room.status = 'MATCHED';
    await room.save();
    return true;
  }

  return false;
};

export const submitSwipe = async (roomCode, user, { foodItemId, direction }) => {
  if (!['LIKE', 'DISLIKE', 'SUPER_LIKE'].includes(direction)) {
    throw new ApiError(400, 'direction must be LIKE, DISLIKE, or SUPER_LIKE');
  }

  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );
  if (!['SWIPING', 'MATCHED', 'OPEN'].includes(room.status)) {
    throw new ApiError(400, 'Room is not in swiping state yet');
  }

  const participant = await CraveMatchParticipant.findOne({ roomId: room._id, userId: user._id });
  if (!participant) {
    throw new ApiError(403, 'You must join the room before swiping');
  }

  try {
    await CraveMatchSwipe.create({
      roomId: room._id,
      userId: user._id,
      foodItemId,
      direction,
    });
  } catch (err) {
    if (err.code === 11000) {
      throw new ApiError(409, 'Duplicate swipe is not allowed for this dish');
    }
    throw err;
  }

  const matched = await evaluateMatches(room);
  emitToCraveRoom(room.roomCode, 'crave:swipe_progress', {
    roomCode: room.roomCode,
    userId: user._id,
    foodItemId,
    direction,
  });
  if (matched) {
    emitToCraveRoom(room.roomCode, 'crave:matches_ready', { roomCode: room.roomCode });
  }
  emitToCraveRoom(room.roomCode, matched ? 'crave_match:matched' : 'crave_match:swipe', {
    roomCode: room.roomCode,
    userId: user._id,
    foodItemId,
    direction,
  });

  return buildRoomState(room.roomCode, user._id);
};

export const finalizeTieBreaker = async (roomCode, user) => {
  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );
  if (room.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can finalize results');
  }

  const [participants, swipes, deck] = await Promise.all([
    CraveMatchParticipant.find({ roomId: room._id }),
    CraveMatchSwipe.find({ roomId: room._id }),
    getDeckForCollege(room.collegeId),
  ]);

  const pCount = Math.max(1, participants.length);
  const stats = new Map(deck.map((d) => [d._id.toString(), { foodId: d._id, positive: 0, score: 0 }]));
  for (const s of swipes) {
    const entry = stats.get(s.foodItemId.toString());
    if (!entry) continue;
    if (s.direction === 'LIKE') {
      entry.positive += 1;
      entry.score += 1;
    } else if (s.direction === 'SUPER_LIKE') {
      entry.positive += 1;
      entry.score += 2;
    }
  }
  const list = [...stats.values()];
  const unanimous = list.filter((e) => e.positive === pCount && pCount >= 2);
  const majority60 = list.filter((e) => e.positive / pCount >= 0.6);

  if (unanimous.length > 0) {
    room.matchType = 'UNANIMOUS';
    room.matchedFoodItemIds = unanimous.map((e) => e.foodId);
  } else if (majority60.length > 0) {
    room.matchType = 'MAJORITY_60';
    room.matchedFoodItemIds = majority60.map((e) => e.foodId);
  } else {
    room.matchType = 'TIE_BREAKER_TOP3';
    const ranked = list.filter((e) => e.score > 0).sort((a, b) => b.score - a.score).slice(0, 3);
    room.matchedFoodItemIds =
      ranked.length > 0 ? ranked.map((e) => e.foodId) : deck.slice(0, 3).map((d) => d._id);
  }

  room.status = 'MATCHED';
  await room.save();

  emitToCraveRoom(room.roomCode, 'crave:matches_ready', { roomCode: room.roomCode });
  emitToCraveRoom(room.roomCode, 'crave_match:matched', { roomCode: room.roomCode });
  return buildRoomState(room.roomCode, user._id);
};

export const confirmItems = async (roomCode, user, { selectedItems = [] }) => {
  const room = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );

  const sanitized = selectedItems
    .filter((i) => i.foodItemId && Number(i.qty) > 0)
    .map((i) => ({ foodItemId: i.foodItemId, qty: Number(i.qty) }));

  if (sanitized.length === 0) {
    throw new ApiError(400, 'Select at least one dish with quantity >= 1 to confirm');
  }

  const participant = await CraveMatchParticipant.findOneAndUpdate(
    { roomId: room._id, userId: user._id },
    { $set: { selectedItems: sanitized, isConfirmed: true } },
    { new: true }
  );
  if (!participant) throw new ApiError(403, 'You must join the room first');

  emitToCraveRoom(room.roomCode, 'crave_match:updated', { roomCode: room.roomCode });
  return buildRoomState(room.roomCode, user._id);
};

export const checkoutRoom = async (roomCode, user) => {
  const existingRoom = await ensureRoomNotExpired(
    await CraveMatchRoom.findOne({ roomCode: roomCode.toUpperCase() })
  );
  if (existingRoom.hostUserId.toString() !== user._id.toString()) {
    throw new ApiError(403, 'Only the host can checkout the group order');
  }

  const lockedRoom = await CraveMatchRoom.findOneAndUpdate(
    { _id: existingRoom._id, status: { $ne: 'CONVERTED' } },
    { $set: { status: 'CONVERTED' } },
    { new: true }
  );
  if (!lockedRoom) {
    throw new ApiError(409, 'Room has already been converted into an order');
  }

  try {
    const order = await runInTransaction(async (session) => {
      const opts = session ? { session } : {};
      const participants = await CraveMatchParticipant.find({ roomId: lockedRoom._id }, null, opts);
      const confirmed = participants.filter((p) => p.isConfirmed && p.selectedItems.length > 0);
      if (confirmed.length === 0) {
        throw new ApiError(400, 'At least one participant must confirm their items before checkout');
      }

      const allFoodIds = confirmed.flatMap((p) => p.selectedItems.map((i) => i.foodItemId));
      const foods = await FoodItem.find({ _id: { $in: allFoodIds } }, null, opts);
      const foodMap = new Map(foods.map((f) => [f._id.toString(), f]));

      let subtotal = 0;
      const orderItems = [];
      let primaryRestaurantId = foods[0]?.restaurantId;

      const participantTotals = [];
      for (const p of confirmed) {
        let pSum = 0;
        for (const entry of p.selectedItems) {
          const food = foodMap.get(entry.foodItemId.toString());
          if (!food) continue;
          const lineTotal = food.price * entry.qty;
          subtotal += lineTotal;
          pSum += lineTotal;
          orderItems.push({
            userId: p.userId,
            foodItemId: food._id,
            itemNameSnapshot: food.name,
            unitPriceSnapshot: food.price,
            quantity: entry.qty,
            lineTotal,
          });
        }
        participantTotals.push({ userId: p.userId, itemsSubtotal: pSum });
      }

      const deliveryFee = subtotal >= 500 ? 0 : 40;
      const totalAmount = subtotal + deliveryFee;
      const deliveryShare = Math.round((deliveryFee / confirmed.length) * 100) / 100;

      const [createdOrder] = await Order.create(
        [
          {
            orderNumber: `ORD-CM-${Date.now().toString().slice(-6)}`,
            userId: user._id,
            collegeId: lockedRoom.collegeId,
            hostelId: lockedRoom.hostelId,
            roomNumber: user.roomNumber || '',
            restaurantId: primaryRestaurantId,
            sourceType: 'CRAVE_MATCH',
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
        orderItems.map((oi) => ({ ...oi, orderId: createdOrder._id })),
        opts
      );

      for (const pt of participantTotals) {
        const share = Math.round((pt.itemsSubtotal + deliveryShare) * 100) / 100;
        await User.findByIdAndUpdate(pt.userId, { $inc: { walletBalance: -share } }, opts);
        await Payment.create(
          [
            {
              userId: pt.userId,
              orderId: createdOrder._id,
              amount: share,
              method: 'SWIGGY_MONEY',
              purpose: 'SPLIT_PAYMENT',
              status: 'SUCCESS',
              idempotencyKey: `cm-${lockedRoom._id}-${pt.userId}`,
            },
          ],
          opts
        );
      }

      lockedRoom.convertedOrderId = createdOrder._id;
      await lockedRoom.save(opts);
      return createdOrder;
    });

    emitToCraveRoom(lockedRoom.roomCode, 'crave_match:converted', {
      roomCode: lockedRoom.roomCode,
      orderId: order._id,
      orderNumber: order.orderNumber,
    });

    return { order, roomCode: lockedRoom.roomCode };
  } catch (err) {
    await CraveMatchRoom.findByIdAndUpdate(lockedRoom._id, {
      $set: { status: existingRoom.status },
    });
    throw err;
  }
};
