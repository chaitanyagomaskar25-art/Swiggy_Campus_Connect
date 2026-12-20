import {
  CampusRunner,
  CompensationRecord,
  DelayEvent,
  DeliveryAssignment,
  EvidenceFile,
  Notification,
  Order,
  SupportTicket,
  User,
} from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import { runInTransaction } from '../utils/transaction.js';
import { uploadToStorage } from './cloudinaryService.js';
import { emitDelayShieldAlert, emitNotificationToUser, emitOrderStatus } from './socketService.js';

const ACTIVE_SLA_STATUSES = [
  'PLACED',
  'PREPARING',
  'PARTNER_EN_ROUTE',
  'AT_CAMPUS_GATE',
  'COLLECTED_BY_RUNNER',
  'OUT_FOR_HOSTEL',
];

const SAFE_REASONS = [
  'HEAVY_GATE_TRAFFIC',
  'RESTAURANT_PREP_BACKLOG',
  'WEATHER_HOLD',
  'CAMPUS_SECURITY_CHECK',
  'OTHER',
];

export const checkActiveOrdersSla = async () => {
  const now = new Date();
  const overdueOrders = await Order.find({
    status: { $in: ACTIVE_SLA_STATUSES },
    promisedETA: { $lt: now },
  });

  let triggeredCount = 0;
  for (const order of overdueOrders) {
    const delayMinutes = Math.max(1, Math.round((now - order.promisedETA) / 60000));
    order.delayStatus = 'DELAYED';
    if (!order.revisedETA || order.revisedETA < now) {
      order.revisedETA = new Date(now.getTime() + 10 * 60 * 1000);
    }
    await order.save();

    const existingEvent = await DelayEvent.findOne({
      orderId: order._id,
      eventType: 'ETA_BREACH',
    });

    if (!existingEvent) {
      await DelayEvent.create({
        orderId: order._id,
        eventType: 'ETA_BREACH',
        safeReason: 'HEAVY_GATE_TRAFFIC',
        delayMinutes,
        approximateZone: order.coarseZoneLabel || 'Campus Main Gate Approach',
        isMoving: false,
        isStationaryConfirmed: true,
        safetyConfirmed: true,
        detectedAt: now,
      });
      emitDelayShieldAlert(order._id, order.userId, {
        orderId: order._id,
        orderNumber: order.orderNumber,
        delayMinutes,
        revisedETA: order.revisedETA,
        coarseZoneLabel: order.coarseZoneLabel,
      });
      triggeredCount += 1;
    } else if (delayMinutes > existingEvent.delayMinutes) {
      existingEvent.delayMinutes = delayMinutes;
      await existingEvent.save();
    }
  }

  return triggeredCount;
};

let slaInterval = null;
export const startSlaMonitorJob = () => {
  if (slaInterval) return slaInterval;
  slaInterval = setInterval(() => {
    checkActiveOrdersSla().catch((err) => {
      console.error('SLA Monitor error:', err.message);
    });
  }, 60 * 1000);
  return slaInterval;
};

export const stopSlaMonitorJob = () => {
  if (slaInterval) {
    clearInterval(slaInterval);
    slaInterval = null;
  }
};

export const getOrderDelayShield = async (orderId, user) => {
  const order = await Order.findById(orderId)
    .select(
      'orderNumber userId status delayStatus promisedETA revisedETA coarseZoneLabel deliveryFee totalAmount timeline'
    )
    .populate('restaurantId', 'name')
    .populate('hostelId', 'name code');

  if (!order) throw new ApiError(404, 'Order not found');
  if (order.userId.toString() !== user._id.toString() && user.role !== 'ADMIN' && user.role !== 'RUNNER') {
    throw new ApiError(403, 'Not authorized to view DelayShield for this order');
  }

  const [delayEvents, tickets, compensations] = await Promise.all([
    DelayEvent.find({ orderId: order._id }).sort({ createdAt: -1 }),
    SupportTicket.find({ orderId: order._id }).sort({ createdAt: -1 }),
    CompensationRecord.find({ orderId: order._id }).sort({ createdAt: -1 }),
  ]);

  return { order, delayEvents, tickets, compensations };
};

export const submitSafeStatusUpdate = async (
  orderId,
  user,
  {
    safeReason = 'HEAVY_GATE_TRAFFIC',
    coarseZoneLabel = 'Campus Main Gate Approach',
    revisedEtaMinutes = 10,
    isMoving = false,
    isStationaryConfirmed = false,
    safetyConfirmed = false,
  },
  file
) => {
  if (!SAFE_REASONS.includes(safeReason)) {
    throw new ApiError(400, `safeReason must be one of: ${SAFE_REASONS.join(', ')}`);
  }

  const movingFlag = isMoving === true || isMoving === 'true';
  const stationaryFlag = isStationaryConfirmed === true || isStationaryConfirmed === 'true';
  const safetyFlag = safetyConfirmed === true || safetyConfirmed === 'true';

  if (file && (movingFlag || !stationaryFlag || !safetyFlag)) {
    throw new ApiError(
      400,
      'Photographs are strictly prohibited while moving or without stationary safety confirmation'
    );
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (user.role === 'RUNNER') {
    const runner = await CampusRunner.findOne({ userId: user._id });
    const assigned = runner
      ? await DeliveryAssignment.exists({ orderId: order._id, runnerId: runner._id })
      : null;
    if (!assigned) {
      throw new ApiError(403, 'Only the assigned runner or Admin can post DelayShield status');
    }
  }

  const now = new Date();
  const revisedETA = new Date(now.getTime() + Math.max(5, Number(revisedEtaMinutes) || 10) * 60000);
  const delayMinutes = Math.max(
    0,
    Math.round((revisedETA.getTime() - order.promisedETA.getTime()) / 60000)
  );

  order.coarseZoneLabel = String(coarseZoneLabel).trim() || 'Campus Main Gate Approach';
  order.revisedETA = revisedETA;
  if (delayMinutes >= 15) order.delayStatus = 'DELAYED';
  order.timeline.push({
    status: order.status,
    timestamp: now,
    note: `DelayShield Safe Update (${safeReason}) at ${order.coarseZoneLabel}`,
    actorRole: user.role,
  });
  await order.save();

  const event = await DelayEvent.create({
    orderId: order._id,
    eventType: 'GATE_WAIT',
    safeReason,
    delayMinutes,
    approximateZone: order.coarseZoneLabel,
    isMoving: movingFlag,
    isStationaryConfirmed: stationaryFlag,
    safetyConfirmed: safetyFlag,
    detectedAt: now,
  });

  if (file) {
    const uploaded = await uploadToStorage(file, 'swiggy-campus-connect/delay-shield');
    await EvidenceFile.create({
      uploadedBy: user._id,
      entityType: 'DELAY_EVENT',
      entityId: event._id,
      fileUrl: uploaded.url,
      publicId: uploaded.publicId,
      storageProvider: uploaded.storageProvider,
      mimeType: uploaded.mimeType,
    });
  }

  emitOrderStatus(order._id, order.userId, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    status: order.status,
    revisedETA: order.revisedETA,
    coarseZoneLabel: order.coarseZoneLabel,
  });
  emitDelayShieldAlert(order._id, order.userId, {
    orderId: order._id,
    orderNumber: order.orderNumber,
    safeReason,
    revisedETA: order.revisedETA,
    coarseZoneLabel: order.coarseZoneLabel,
  });

  return { order, event };
};

export const createComplaint = async (
  orderId,
  user,
  { category = 'DELAY', description = '' },
  file
) => {
  if (!description || !description.trim()) {
    throw new ApiError(400, 'Complaint description is required');
  }

  const order = await Order.findById(orderId);
  if (!order) throw new ApiError(404, 'Order not found');

  if (user.role === 'RUNNER') {
    const runner = await CampusRunner.findOne({ userId: user._id });
    const assigned = runner
      ? await DeliveryAssignment.exists({ orderId: order._id, runnerId: runner._id })
      : null;
    if (!assigned) {
      throw new ApiError(403, 'Only the assigned runner or Admin can post DelayShield status');
    }
  }
  if (order.userId.toString() !== user._id.toString() && user.role !== 'ADMIN') {
    throw new ApiError(403, 'Not authorized to file a complaint for this order');
  }

  const existingTicket = await SupportTicket.findOne({
    orderId: order._id,
    userId: user._id,
    category,
  });
  if (existingTicket) {
    throw new ApiError(409, `A ${category} complaint already exists for this order`);
  }

  const delayEvents = await DelayEvent.find({ orderId: order._id }).sort({ delayMinutes: -1 });
  const referenceEnd = order.actualDeliveredAt || new Date();
  const timelineDelayMins = Math.max(
    0,
    Math.round((referenceEnd.getTime() - order.promisedETA.getTime()) / 60000)
  );
  const verifiedDelayMins = Math.max(timelineDelayMins, delayEvents[0]?.delayMinutes || 0);

  return runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const ticketNumber = `TKT-${Date.now().toString().slice(-6)}`;

    // 15–29 mins verified delay -> automatic ₹30 coupon; 30+ mins or other categories -> HUMAN_REVIEW
    const isAutoEligible =
      category === 'DELAY' &&
      verifiedDelayMins >= 15 &&
      verifiedDelayMins < 30 &&
      (order.delayStatus === 'DELAYED' || delayEvents.length > 0);

    const [ticket] = await SupportTicket.create(
      [
        {
          ticketNumber,
          orderId: order._id,
          userId: user._id,
          delayEventId: delayEvents[0]?._id || null,
          category,
          description: description.trim(),
          status: isAutoEligible ? 'RESOLVED' : 'HUMAN_REVIEW',
          resolutionNote: isAutoEligible
            ? `Auto-resolved: ${verifiedDelayMins}m verified delay (15-29m tier -> ₹30 coupon).`
            : `Routed to HUMAN_REVIEW (verified delay: ${verifiedDelayMins}m).`,
        },
      ],
      opts
    );

    if (file) {
      const uploaded = await uploadToStorage(file, 'swiggy-campus-connect/delay-shield');
      await EvidenceFile.create(
        [
          {
            uploadedBy: user._id,
            entityType: 'SUPPORT_TICKET',
            entityId: ticket._id,
            fileUrl: uploaded.url,
            publicId: uploaded.publicId,
            storageProvider: uploaded.storageProvider,
            mimeType: uploaded.mimeType,
          },
        ],
        opts
      );
    }

    let compensation = null;
    if (isAutoEligible) {
      const [comp] = await CompensationRecord.create(
        [
          {
            ticketId: ticket._id,
            orderId: order._id,
            userId: user._id,
            compensationType: 'DISCOUNT_COUPON',
            amount: 30,
            status: 'CREDITED',
            idempotencyKey: `comp-${order._id}-${ticket._id}`,
            auditHistory: [
              {
                action: 'AUTO_COMPENSATION_ISSUED',
                actorId: null,
                note: `Verified ${verifiedDelayMins}m delay (15-29m tier)`,
              },
            ],
          },
        ],
        opts
      );
      compensation = comp;

      const [notif] = await Notification.create(
        [
          {
            userId: user._id,
            title: 'DelayShield Auto-Resolution',
            message: `₹30 coupon issued for ${order.orderNumber} (${verifiedDelayMins}m delay).`,
            type: 'DELAY_SHIELD',
            metadata: { orderId: order._id.toString(), ticketId: ticket._id.toString() },
          },
        ],
        opts
      );
      emitNotificationToUser(user._id, notif);
    }

    return { ticket, compensation, verifiedDelayMins };
  });
};

export const listAdminTickets = async () =>
  SupportTicket.find()
    .populate('orderId', 'orderNumber deliveryFee totalAmount delayStatus promisedETA actualDeliveredAt')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 });

export const reviewTicket = async (
  ticketId,
  adminUser,
  { decision, note = '' }
) => {
  if (!['APPROVE', 'REJECT'].includes(decision)) {
    throw new ApiError(400, 'decision must be APPROVE or REJECT');
  }

  return runInTransaction(async (session) => {
    const opts = session ? { session } : {};
    const ticket = await SupportTicket.findById(ticketId, null, opts);
    if (!ticket) throw new ApiError(404, 'Support ticket not found');

    const existingComp = await CompensationRecord.findOne({ ticketId: ticket._id }, null, opts);
    if (existingComp) {
      return { ticket, compensation: existingComp, idempotent: true };
    }

    const order = await Order.findById(ticket.orderId, null, opts);
    const delayEvents = await DelayEvent.find({ orderId: ticket.orderId }, null, opts).sort({
      delayMinutes: -1,
    });
    const referenceEnd = order.actualDeliveredAt || new Date();
    const timelineDelayMins = Math.max(
      0,
      Math.round((referenceEnd.getTime() - order.promisedETA.getTime()) / 60000)
    );
    const verifiedDelayMins = Math.max(timelineDelayMins, delayEvents[0]?.delayMinutes || 0);

    let compensationType = 'NONE';
    let amount = 0;

    if (decision === 'APPROVE') {
      if (verifiedDelayMins >= 30) {
        compensationType = 'FEE_REFUND';
        amount = (order?.deliveryFee || 0) + 40;
      } else {
        compensationType = 'DISCOUNT_COUPON';
        amount = 30;
      }
    }

    const [comp] = await CompensationRecord.create(
      [
        {
          ticketId: ticket._id,
          orderId: ticket.orderId,
          userId: ticket.userId,
          compensationType,
          amount,
          status: decision === 'APPROVE' ? 'CREDITED' : 'REJECTED',
          idempotencyKey: `comp-${ticket.orderId}-${ticket._id}`,
          auditHistory: [
            {
              action: decision === 'APPROVE' ? 'ADMIN_APPROVED' : 'ADMIN_REJECTED',
              actorId: adminUser._id,
              note: note || `Verified delay: ${verifiedDelayMins}m`,
            },
          ],
        },
      ],
      opts
    );

    if (decision === 'APPROVE' && compensationType === 'FEE_REFUND' && amount > 0) {
      await User.findByIdAndUpdate(ticket.userId, { $inc: { walletBalance: amount } }, opts);
    }

    ticket.status = decision === 'APPROVE' ? 'RESOLVED' : 'REJECTED';
    ticket.reviewedBy = adminUser._id;
    ticket.resolutionNote = note || ticket.resolutionNote;
    await ticket.save(opts);

    return { ticket, compensation: comp, idempotent: false };
  });
};
