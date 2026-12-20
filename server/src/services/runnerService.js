import {
  CampusConfiguration,
  CampusRunner,
  DeliveryAssignment,
  DeliveryHandoff,
  EvidenceFile,
  Order,
  RunnerEarning,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';
import { uploadToStorage } from './cloudinaryService.js';
import { emitOrderStatus, emitRunnerAssignmentOffer, emitRunnerUpdate } from './socketService.js';

const MAX_OTP_ATTEMPTS = 5;

const generateOtp4 = () => String(Math.floor(1000 + Math.random() * 9000));

const ensureWithinOperatingHours = async (collegeId) => {
  const config = await CampusConfiguration.findOne({ collegeId });
  const start = config?.operatingStartHour ?? 0;
  const end = config?.operatingEndHour ?? 24;
  const hour = new Date().getHours();
  if (hour < start || hour >= end) {
    throw new ApiError(
      403,
      `Campus Runner operations are only active between ${start}:00 and ${end}:00`
    );
  }
  return config;
};

export const createAssignmentForGateOrder = async (order) => {
  const existing = await DeliveryAssignment.findOne({ orderId: order._id });
  if (existing) return existing;

  const config = await CampusConfiguration.findOne({ collegeId: order.collegeId });
  const payout = config?.runnerMaxPayout
    ? Math.round((config.runnerMinPayout + config.runnerMaxPayout) / 2)
    : 18;

  const assignment = await DeliveryAssignment.create({
    orderId: order._id,
    collegeId: order.collegeId,
    runnerId: null,
    pickupGate: 'Main Gate',
    dropHostelId: order.hostelId,
    status: 'AVAILABLE',
    payoutAmount: payout,
  });

  await DeliveryHandoff.create({
    assignmentId: assignment._id,
    orderId: order._id,
    gateHandoverOtp: generateOtp4(),
    studentDeliveryPin: generateOtp4(),
  });

  emitRunnerAssignmentOffer(order.collegeId, {
    assignmentId: assignment._id,
    orderId: order._id,
    orderNumber: order.orderNumber,
    pickupGate: assignment.pickupGate,
    payoutAmount: assignment.payoutAmount,
  });
  return assignment;
};

export const onboardRunner = async (
  user,
  {
    studentIdNumber,
    emergencyContactName,
    emergencyContactPhone,
    preferredHostelZones = [],
    safetyAgreementAccepted,
  },
  file
) => {
  if (safetyAgreementAccepted !== true && safetyAgreementAccepted !== 'true') {
    throw new ApiError(400, 'You must accept the Campus Runner Safety Agreement');
  }
  if (!studentIdNumber || !emergencyContactName || !emergencyContactPhone) {
    throw new ApiError(
      400,
      'studentIdNumber, emergencyContactName, and emergencyContactPhone are required'
    );
  }

  let idCardImageUrl = '/uploads/pending-runner-id.jpg';
  if (file) {
    const uploaded = await uploadToStorage(file, 'swiggy-campus-connect/runner-ids');
    idCardImageUrl = uploaded.url;
    await EvidenceFile.create({
      uploadedBy: user._id,
      entityType: 'RUNNER_ID',
      entityId: user._id,
      fileUrl: uploaded.url,
      publicId: uploaded.publicId,
      storageProvider: uploaded.storageProvider,
      mimeType: uploaded.mimeType,
    });
  }

  const zones = Array.isArray(preferredHostelZones)
    ? preferredHostelZones
    : String(preferredHostelZones || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

  const existing = await CampusRunner.findOne({ userId: user._id });
  if (existing) {
    existing.studentIdNumber = studentIdNumber.trim();
    existing.idCardImageUrl = idCardImageUrl;
    existing.emergencyContact = {
      name: emergencyContactName.trim(),
      phone: emergencyContactPhone.trim(),
    };
    existing.preferredHostelZones = zones;
    existing.safetyAgreementAccepted = true;
    existing.verificationStatus = 'PENDING';
    await existing.save();
    return existing;
  }

  return CampusRunner.create({
    userId: user._id,
    collegeId: user.collegeId?._id || user.collegeId,
    hostelId: user.hostelId?._id || user.hostelId,
    studentIdNumber: studentIdNumber.trim(),
    idCardImageUrl,
    emergencyContact: {
      name: emergencyContactName.trim(),
      phone: emergencyContactPhone.trim(),
    },
    preferredHostelZones: zones,
    safetyAgreementAccepted: true,
    verificationStatus: 'PENDING',
    isOnline: false,
  });
};

export const getRunnerProfile = async (userId) =>
  CampusRunner.findOne({ userId })
    .populate('preferredHostelZones', 'name code')
    .populate('collegeId', 'name code')
    .populate('hostelId', 'name code');

export const toggleAvailability = async (runnerProfile, isOnline) => {
  runnerProfile.isOnline = Boolean(isOnline);
  await runnerProfile.save();
  return runnerProfile;
};

export const listAvailableAssignments = async (runnerProfile) => {
  await ensureWithinOperatingHours(runnerProfile.collegeId);
  return DeliveryAssignment.find({
    collegeId: runnerProfile.collegeId,
    status: 'AVAILABLE',
    runnerId: null,
    rejectedByRunnerIds: { $ne: runnerProfile._id },
  })
    .populate('orderId', 'orderNumber totalAmount roomNumber status')
    .populate('dropHostelId', 'name code')
    .sort({ createdAt: -1 });
};

export const listMyAssignments = async (runnerProfile) => {
  const assignments = await DeliveryAssignment.find({ runnerId: runnerProfile._id })
    .populate('orderId', 'orderNumber totalAmount roomNumber status')
    .populate('dropHostelId', 'name code')
    .sort({ createdAt: -1 });

  const handoffs = await DeliveryHandoff.find({
    assignmentId: { $in: assignments.map((a) => a._id) },
  });
  const handoffMap = new Map(handoffs.map((h) => [h.assignmentId.toString(), h]));

  return assignments.map((a) => ({
    ...a.toObject(),
    handoff: handoffMap.get(a._id.toString()) || null,
  }));
};

export const acceptAssignment = async (assignmentId, runnerProfile) => {
  await ensureWithinOperatingHours(runnerProfile.collegeId);
  if (!runnerProfile.isOnline) {
    throw new ApiError(400, 'Go online before accepting delivery assignments');
  }

  const activeCount = await DeliveryAssignment.countDocuments({
    runnerId: runnerProfile._id,
    status: { $in: ['ACCEPTED', 'COLLECTED', 'OUT_FOR_DELIVERY'] },
  });
  if (activeCount >= (runnerProfile.maxActiveParcels || 3)) {
    throw new ApiError(
      409,
      `Parcel limit reached (maximum ${runnerProfile.maxActiveParcels || 3} active deliveries)`
    );
  }

  // Atomic claim so two runners cannot accept the same assignment concurrently
  const claimed = await DeliveryAssignment.findOneAndUpdate(
    {
      _id: assignmentId,
      collegeId: runnerProfile.collegeId,
      runnerId: null,
      status: 'AVAILABLE',
    },
    {
      $set: {
        runnerId: runnerProfile._id,
        status: 'ACCEPTED',
        assignedAt: new Date(),
      },
    },
    { new: true }
  )
    .populate('orderId', 'orderNumber totalAmount roomNumber status')
    .populate('dropHostelId', 'name code');

  if (!claimed) {
    throw new ApiError(409, 'Assignment already claimed by another runner or unavailable');
  }

  emitRunnerUpdate(runnerProfile.collegeId, { assignmentId: claimed._id, status: 'ACCEPTED' });
  return claimed;
};

export const rejectAssignment = async (assignmentId, runnerProfile) => {
  const assignment = await DeliveryAssignment.findById(assignmentId);
  if (!assignment) throw new ApiError(404, 'Assignment not found');

  if (
    assignment.runnerId &&
    assignment.runnerId.toString() === runnerProfile._id.toString() &&
    assignment.status === 'ACCEPTED'
  ) {
    assignment.runnerId = null;
    assignment.status = 'AVAILABLE';
    assignment.assignedAt = null;
  }

  if (!assignment.rejectedByRunnerIds.some((id) => id.toString() === runnerProfile._id.toString())) {
    assignment.rejectedByRunnerIds.push(runnerProfile._id);
  }
  await assignment.save();
  emitRunnerUpdate(runnerProfile.collegeId, { assignmentId: assignment._id, status: assignment.status });
  return assignment;
};

export const verifyGateHandoverOtp = async (
  assignmentId,
  runnerProfile,
  { otp, foodSafetyChecked }
) => {
  if (!foodSafetyChecked) {
    throw new ApiError(400, 'Confirm food-safety seal check before collecting parcel');
  }

  const assignment = await DeliveryAssignment.findOne({
    _id: assignmentId,
    runnerId: runnerProfile._id,
  });
  if (!assignment) throw new ApiError(404, 'Assignment not found for this runner');
  if (assignment.status !== 'ACCEPTED') {
    throw new ApiError(400, `Cannot verify gate OTP in ${assignment.status} state`);
  }

  const handoff = await DeliveryHandoff.findOne({ assignmentId: assignment._id });
  if (!handoff) throw new ApiError(404, 'Handoff record not found');
  if (handoff.gateOtpAttempts >= MAX_OTP_ATTEMPTS) {
    throw new ApiError(429, 'Maximum Gate OTP attempts exceeded; contact Admin support');
  }

  if (String(otp).trim() !== handoff.gateHandoverOtp) {
    handoff.gateOtpAttempts += 1;
    await handoff.save();
    throw new ApiError(
      400,
      `Invalid Gate Handover OTP (${MAX_OTP_ATTEMPTS - handoff.gateOtpAttempts} attempts left)`
    );
  }

  handoff.gateHandoverVerifiedAt = new Date();
  handoff.foodSafetyChecked = true;
  await handoff.save();

  assignment.status = 'COLLECTED';
  await assignment.save();

  const order = await Order.findByIdAndUpdate(
    assignment.orderId,
    {
      $set: { status: 'COLLECTED_BY_RUNNER' },
      $push: {
        timeline: {
          status: 'COLLECTED_BY_RUNNER',
          timestamp: new Date(),
          note: 'Collected at Main Gate with verified OTP & safety seal',
          actorRole: 'RUNNER',
        },
      },
    },
    { new: true }
  );

  emitOrderStatus(order._id, order.userId, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
  });

  return { assignment, handoff };
};

export const markOutForHostel = async (assignmentId, runnerProfile) => {
  const assignment = await DeliveryAssignment.findOne({
    _id: assignmentId,
    runnerId: runnerProfile._id,
  });
  if (!assignment) throw new ApiError(404, 'Assignment not found');
  if (assignment.status !== 'COLLECTED') {
    throw new ApiError(400, `Cannot mark OUT_FOR_DELIVERY from ${assignment.status}`);
  }

  assignment.status = 'OUT_FOR_DELIVERY';
  await assignment.save();

  const order = await Order.findByIdAndUpdate(
    assignment.orderId,
    {
      $set: { status: 'OUT_FOR_HOSTEL' },
      $push: {
        timeline: {
          status: 'OUT_FOR_HOSTEL',
          timestamp: new Date(),
          note: 'Campus Runner is on the way to your hostel',
          actorRole: 'RUNNER',
        },
      },
    },
    { new: true }
  );

  emitOrderStatus(order._id, order.userId, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
  });

  return assignment;
};

export const verifyStudentDeliveryOtp = async (assignmentId, runnerProfile, { otp }) => {
  const assignment = await DeliveryAssignment.findOne({
    _id: assignmentId,
    runnerId: runnerProfile._id,
  });
  if (!assignment) throw new ApiError(404, 'Assignment not found');
  if (!['COLLECTED', 'OUT_FOR_DELIVERY'].includes(assignment.status)) {
    throw new ApiError(400, `Cannot complete delivery from ${assignment.status}`);
  }

  const handoff = await DeliveryHandoff.findOne({ assignmentId: assignment._id });
  if (!handoff) throw new ApiError(404, 'Handoff record not found');
  if (handoff.studentOtpAttempts >= MAX_OTP_ATTEMPTS) {
    throw new ApiError(429, 'Maximum Student OTP attempts exceeded; contact Admin support');
  }

  if (String(otp).trim() !== handoff.studentDeliveryPin) {
    handoff.studentOtpAttempts += 1;
    await handoff.save();
    throw new ApiError(
      400,
      `Invalid Student Delivery OTP (${MAX_OTP_ATTEMPTS - handoff.studentOtpAttempts} attempts left)`
    );
  }

  const result = await runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const lockedAssignment = await DeliveryAssignment.findOneAndUpdate(
      { _id: assignment._id, status: { $ne: 'DELIVERED' } },
      { $set: { status: 'DELIVERED', deliveredAt: new Date() } },
      { new: true, ...opts }
    );
    if (!lockedAssignment) {
      throw new ApiError(409, 'Delivery already completed');
    }

    handoff.studentDeliveryVerifiedAt = new Date();
    await handoff.save(opts);

    const [earning] = await RunnerEarning.create(
      [
        {
          runnerId: runnerProfile._id,
          assignmentId: lockedAssignment._id,
          orderId: lockedAssignment.orderId,
          amount: lockedAssignment.payoutAmount,
          status: 'CREDITED',
          creditedAt: new Date(),
        },
      ],
      opts
    );

    await CampusRunner.findByIdAndUpdate(
      runnerProfile._id,
      { $inc: { totalDeliveries: 1 } },
      opts
    );

    await User.findByIdAndUpdate(
      runnerProfile.userId,
      { $inc: { walletBalance: lockedAssignment.payoutAmount } },
      opts
    );

    const order = await Order.findByIdAndUpdate(
      lockedAssignment.orderId,
      {
        $set: { status: 'DELIVERED', actualDeliveredAt: new Date() },
        $push: {
          timeline: {
            status: 'DELIVERED',
            timestamp: new Date(),
            note: 'Delivered to student at hostel with verified PIN',
            actorRole: 'RUNNER',
          },
        },
      },
      { new: true, ...opts }
    );

    return { assignment: lockedAssignment, earning, order };
  });

  emitOrderStatus(result.order._id, result.order.userId, {
    orderId: result.order._id,
    orderNumber: result.order.orderNumber,
    status: result.order.status,
  });

  return result;
};

export const getRunnerEarnings = async (runnerProfile, { fromDate, toDate } = {}) => {
  const filter = { runnerId: runnerProfile._id };
  if (fromDate || toDate) {
    filter.createdAt = {};
    if (fromDate) filter.createdAt.$gte = new Date(fromDate);
    if (toDate) {
      const end = new Date(toDate);
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const earnings = await RunnerEarning.find(filter)
    .populate('orderId', 'orderNumber totalAmount')
    .populate({
      path: 'assignmentId',
      select: 'pickupGate dropHostelId deliveredAt',
      populate: { path: 'dropHostelId', select: 'name' },
    })
    .sort({ createdAt: -1 });

  const totalEarnings = earnings.reduce((sum, e) => sum + e.amount, 0);
  const totalTrips = earnings.length;
  const averagePayout = totalTrips > 0 ? Math.round((totalEarnings / totalTrips) * 100) / 100 : 0;

  return {
    totalEarnings,
    totalTrips,
    averagePayout,
    earnings,
  };
};
