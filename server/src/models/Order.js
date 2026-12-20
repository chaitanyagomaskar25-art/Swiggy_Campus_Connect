import mongoose from 'mongoose';

const timelineEntrySchema = new mongoose.Schema(
  {
    status: { type: String, required: true },
    timestamp: { type: Date, default: Date.now },
    note: { type: String, default: '' },
    actorRole: { type: String, default: 'SYSTEM' },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
    roomNumber: { type: String, default: '', trim: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    poolId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusPool', default: null },
    sourceType: {
      type: String,
      enum: ['SOLO', 'DIRECT', 'CRAVE_MATCH', 'CAMPUS_POOL'],
      default: 'SOLO',
    },
    subtotal: { type: Number, required: true, min: 1 },
    gstTotal: { type: Number, default: 0, min: 0 },
    packagingFee: { type: Number, default: 0, min: 0 },
    deliveryFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 1 },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'PARTIALLY_REFUNDED', 'REFUNDED'],
      default: 'PENDING',
    },
    status: {
      type: String,
      enum: [
        'PLACED',
        'PREPARING',
        'PARTNER_EN_ROUTE',
        'AT_CAMPUS_GATE',
        'COLLECTED_BY_RUNNER',
        'OUT_FOR_HOSTEL',
        'DELIVERED',
        'CANCELLED',
      ],
      default: 'PLACED',
    },
    promisedETA: { type: Date, required: true },
    revisedETA: { type: Date, default: null },
    coarseZoneLabel: { type: String, default: 'Campus Main Gate Approach' },
    actualDeliveredAt: { type: Date, default: null },
    delayStatus: {
      type: String,
      enum: ['ON_TIME', 'DELAYED'],
      default: 'ON_TIME',
    },
    timeline: [timelineEntrySchema],
  },
  { timestamps: true }
);

orderSchema.index({ userId: 1, createdAt: -1 });
orderSchema.index({ collegeId: 1, status: 1 });

const Order = mongoose.model('Order', orderSchema);
export default Order;
