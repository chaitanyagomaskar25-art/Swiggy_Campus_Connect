import mongoose from 'mongoose';

const subCartItemSchema = new mongoose.Schema(
  {
    foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const poolParticipantSchema = new mongoose.Schema(
  {
    poolId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusPool', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    roomNumber: { type: String, default: '', trim: true },
    items: [subCartItemSchema],
    shareAmount: { type: Number, default: 0, min: 0 },
    gstShare: { type: Number, default: 0, min: 0 },
    couponShare: { type: Number, default: 0, min: 0 },
    deliveryFeeShare: { type: Number, default: 0, min: 0 },
    payableAmount: { type: Number, default: 0, min: 0 },
    paymentStatus: {
      type: String,
      enum: ['PENDING', 'PAID', 'REFUNDED'],
      default: 'PENDING',
    },
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

poolParticipantSchema.index({ poolId: 1, userId: 1 }, { unique: true });

const PoolParticipant = mongoose.model('PoolParticipant', poolParticipantSchema);
export default PoolParticipant;
