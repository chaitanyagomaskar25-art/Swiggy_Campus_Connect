import {
  CampusConfiguration,
  CampusPool,
  CampusRunner,
  College,
  CompensationRecord,
  CraveMatchRoom,
  DelayEvent,
  FoodItem,
  Hostel,
  Notification,
  Order,
  Restaurant,
  RunnerEarning,
  SupportTicket,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { getIO } from './socketService.js';

export const getPilotAnalytics = async (collegeId) => {
  const [
    totalOrders,
    poolOrders,
    craveOrders,
    deliveredOrders,
    delayedOrders,
    verifiedStudents,
    totalStudents,
    verifiedRunners,
    earningsAgg,
    compAgg,
    activePools,
    activeRooms,
  ] = await Promise.all([
    Order.countDocuments({ collegeId }),
    Order.countDocuments({ collegeId, sourceType: 'CAMPUS_POOL' }),
    Order.countDocuments({ collegeId, sourceType: 'CRAVE_MATCH' }),
    Order.countDocuments({ collegeId, status: 'DELIVERED' }),
    Order.countDocuments({ collegeId, delayStatus: 'DELAYED' }),
    User.countDocuments({ collegeId, role: 'STUDENT', collegeVerificationStatus: 'VERIFIED' }),
    User.countDocuments({ collegeId, role: 'STUDENT' }),
    CampusRunner.countDocuments({ collegeId, verificationStatus: 'VERIFIED' }),
    RunnerEarning.aggregate([
      { $group: { _id: null, totalPayout: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    CompensationRecord.aggregate([
      { $match: { status: 'CREDITED' } },
      { $group: { _id: null, totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
    ]),
    CampusPool.countDocuments({ collegeId, status: { $in: ['OPEN', 'PAYMENT_WINDOW'] } }),
    CraveMatchRoom.countDocuments({ collegeId, status: { $in: ['WAITING', 'SWIPING', 'MATCHED'] } }),
  ]);

  const poolAdoptionPct =
    totalOrders > 0 ? Math.round(((poolOrders + craveOrders) / totalOrders) * 100) : 0;
  const slaCompliancePct =
    totalOrders > 0 ? Math.round(((totalOrders - delayedOrders) / totalOrders) * 100) : 100;

  return {
    totalOrders,
    poolOrders,
    craveOrders,
    deliveredOrders,
    delayedOrders,
    poolAdoptionPct,
    slaCompliancePct,
    verifiedStudents,
    totalStudents,
    verifiedRunners,
    runnerPayoutTotal: earningsAgg[0]?.totalPayout || 0,
    runnerTripsTotal: earningsAgg[0]?.count || 0,
    compensationTotal: compAgg[0]?.totalAmount || 0,
    compensationCount: compAgg[0]?.count || 0,
    activePools,
    activeRooms,
  };
};

export const listCollegesAndHostels = async () => {
  const [colleges, hostels, configs] = await Promise.all([
    College.find().sort({ name: 1 }),
    Hostel.find().populate('collegeId', 'name code').sort({ name: 1 }),
    CampusConfiguration.find(),
  ]);
  return { colleges, hostels, configs };
};

export const createCollege = async ({ name, code, city, state, gates = [] }) => {
  if (!name || !code || !city || !state) {
    throw new ApiError(400, 'name, code, city, and state are required');
  }
  const college = await College.create({
    name: name.trim(),
    code: code.trim().toUpperCase(),
    city: city.trim(),
    state: state.trim(),
    gates: Array.isArray(gates)
      ? gates
      : String(gates || '')
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean),
  });
  await CampusConfiguration.create({ collegeId: college._id });
  return college;
};

export const updateCollege = async (id, payload) => {
  const update = { ...payload };
  if (typeof payload.gates === 'string') {
    update.gates = payload.gates
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
  }
  const college = await College.findByIdAndUpdate(id, { $set: update }, { new: true });
  if (!college) throw new ApiError(404, 'College not found');
  return college;
};

export const deleteCollege = async (id) => {
  const deleted = await College.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'College not found');
  await CampusConfiguration.deleteOne({ collegeId: id });
  return { deletedId: id };
};

export const createHostel = async ({ collegeId, name, code, blockType = 'COED', gateDistanceMeters = 400 }) => {
  if (!collegeId || !name || !code) {
    throw new ApiError(400, 'collegeId, name, and code are required');
  }
  return Hostel.create({
    collegeId,
    name: name.trim(),
    code: code.trim().toUpperCase(),
    blockType,
    gateDistanceMeters: Number(gateDistanceMeters) || 400,
  });
};

export const updateHostel = async (id, payload) => {
  const hostel = await Hostel.findByIdAndUpdate(id, { $set: payload }, { new: true });
  if (!hostel) throw new ApiError(404, 'Hostel not found');
  return hostel;
};

export const deleteHostel = async (id) => {
  const deleted = await Hostel.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Hostel not found');
  return { deletedId: id };
};

export const updateCampusConfig = async (collegeId, payload) => {
  const allowed = [
    'poolWindowMinutes',
    'baseDeliveryFee',
    'discountedDeliveryFee',
    'freeDeliveryMinParticipants',
    'freeDeliveryMinSubtotal',
    'runnerMinPayout',
    'runnerMaxPayout',
    'delayThresholdMinutes',
    'operatingStartHour',
    'operatingEndHour',
  ];
  const update = {};
  for (const key of allowed) {
    if (payload[key] !== undefined) update[key] = Number(payload[key]);
  }

  const config = await CampusConfiguration.findOneAndUpdate(
    { collegeId },
    { $set: update },
    { new: true, upsert: true }
  );

  if (payload.gates !== undefined) {
    const gates = Array.isArray(payload.gates)
      ? payload.gates
      : String(payload.gates)
          .split(',')
          .map((g) => g.trim())
          .filter(Boolean);
    await College.findByIdAndUpdate(collegeId, { $set: { gates } });
  }

  return config;
};

export const listAdminRestaurants = async (collegeId, query = {}) => {
  const filter = { collegeId };
  if (query.q) filter.name = { $regex: new RegExp(query.q.trim(), 'i') };
  return Restaurant.find(filter).sort({ name: 1 });
};

export const createRestaurant = async (collegeId, { name, cuisineTags = [], rating = 4.2, prepTimeMinutes = 20, isOpen = true }) => {
  if (!name) throw new ApiError(400, 'Restaurant name is required');
  return Restaurant.create({
    collegeId,
    name: name.trim(),
    cuisineTags: Array.isArray(cuisineTags)
      ? cuisineTags
      : String(cuisineTags || '')
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
    rating: Number(rating) || 4.2,
    prepTimeMinutes: Number(prepTimeMinutes) || 20,
    isOpen: Boolean(isOpen),
  });
};

export const updateRestaurant = async (id, payload) => {
  const update = { ...payload };
  if (typeof payload.cuisineTags === 'string') {
    update.cuisineTags = payload.cuisineTags
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);
  }
  const rest = await Restaurant.findByIdAndUpdate(id, { $set: update }, { new: true });
  if (!rest) throw new ApiError(404, 'Restaurant not found');
  return rest;
};

export const deleteRestaurant = async (id) => {
  const deleted = await Restaurant.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Restaurant not found');
  return { deletedId: id };
};

export const listAdminFoods = async (collegeId, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const restaurants = await Restaurant.find({ collegeId }).select('_id');
  const filter = {
    restaurantId: query.restaurantId || { $in: restaurants.map((r) => r._id) },
  };
  if (query.dataCompleteness) filter.dataCompleteness = query.dataCompleteness;
  if (query.q) filter.name = { $regex: new RegExp(query.q.trim(), 'i') };

  const [foods, total] = await Promise.all([
    FoodItem.find(filter).populate('restaurantId', 'name').sort({ name: 1 }).skip(skip).limit(limit),
    FoodItem.countDocuments(filter),
  ]);

  return {
    foods,
    pagination: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
};

export const createFoodItem = async (payload) => {
  if (!payload.restaurantId || !payload.name || !payload.price) {
    throw new ApiError(400, 'restaurantId, name, and price are required');
  }
  const ingredientsList = Array.isArray(payload.ingredientsList)
    ? payload.ingredientsList
    : String(payload.ingredientsList || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  return FoodItem.create({
    ...payload,
    price: Number(payload.price),
    prepTimeMinutes: Number(payload.prepTimeMinutes) || 20,
    ingredientsList,
    dataCompleteness: ingredientsList.length > 0 ? payload.dataCompleteness || 'VERIFIED' : 'INCOMPLETE',
  });
};

export const updateFoodItem = async (id, payload) => {
  const update = { ...payload };
  if (typeof payload.ingredientsList === 'string') {
    update.ingredientsList = payload.ingredientsList
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  const food = await FoodItem.findByIdAndUpdate(id, { $set: update }, { new: true }).populate(
    'restaurantId',
    'name'
  );
  if (!food) throw new ApiError(404, 'Food item not found');
  return food;
};

export const deleteFoodItem = async (id) => {
  const deleted = await FoodItem.findByIdAndDelete(id);
  if (!deleted) throw new ApiError(404, 'Food item not found');
  return { deletedId: id };
};

export const getMonitoringOverview = async (collegeId) => {
  const [pools, rooms] = await Promise.all([
    CampusPool.find({ collegeId })
      .populate('restaurantId', 'name')
      .populate('hostelId', 'name')
      .populate('hostUserId', 'name')
      .sort({ createdAt: -1 })
      .limit(20),
    CraveMatchRoom.find({ collegeId })
      .populate('hostelId', 'name')
      .populate('hostUserId', 'name')
      .sort({ createdAt: -1 })
      .limit(20),
  ]);
  return { pools, rooms };
};

export const getAuditAndNotifications = async (collegeId) => {
  const [notifications, compensations, delayEvents] = await Promise.all([
    Notification.find().populate('userId', 'name email').sort({ createdAt: -1 }).limit(25),
    CompensationRecord.find()
      .populate('orderId', 'orderNumber')
      .populate('userId', 'name email')
      .sort({ createdAt: -1 })
      .limit(25),
    DelayEvent.find().populate('orderId', 'orderNumber').sort({ createdAt: -1 }).limit(20),
  ]);

  const auditLogs = compensations.flatMap((c) =>
    (c.auditHistory || []).map((entry) => ({
      _id: `${c._id}-${entry.timestamp}`,
      orderNumber: c.orderId?.orderNumber || '-',
      user: c.userId?.name || '-',
      action: entry.action,
      note: entry.note,
      amount: c.amount,
      timestamp: entry.timestamp,
    }))
  );

  return { notifications, auditLogs, delayEvents };
};

export const broadcastNotification = async (collegeId, { title, message, type = 'ORDER' }) => {
  if (!title || !message) throw new ApiError(400, 'title and message are required');
  const users = await User.find({ collegeId, isActive: true }).select('_id');
  const docs = await Notification.insertMany(
    users.map((u) => ({ userId: u._id, title, message, type }))
  );
  const io = getIO();
  if (io) {
    for (const u of users) {
      io.to(`user:${u._id}`).emit('notification:new', { title, message, type });
    }
  }
  return { sentCount: docs.length };
};
