import mongoose from 'mongoose';

const campusPoolSchema = new mongoose.Schema(
  {
    poolCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    hostUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['OPEN', 'PAYMENT_WINDOW', 'LOCKED', 'ORDERED', 'CONVERTED_SOLO', 'EXPIRED', 'CANCELLED'],
      default: 'OPEN',
    },
    subtotal: { type: Number, default: 0, min: 0 },
    gstTotal: { type: Number, default: 0, min: 0 },
    couponDiscount: { type: Number, default: 0, min: 0 },
    deliveryFee: { type: Number, default: 40, min: 0 },
    deliveryTierLabel: { type: String, default: 'STANDARD' },
    runnerFee: { type: Number, default: 18, min: 0 },
    hasExtended: { type: Boolean, default: false },
    expiresAt: { type: Date, required: true },
    paymentWindowExpiresAt: { type: Date, default: null },
    lockedAt: { type: Date, default: null },
    convertedOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
  },
  { timestamps: true }
);

campusPoolSchema.index({ collegeId: 1, hostelId: 1, status: 1 });

const CampusPool = mongoose.model('CampusPool', campusPoolSchema);
export default CampusPool;
