import mongoose from 'mongoose';

const deliveryHandoffSchema = new mongoose.Schema(
  {
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryAssignment',
      required: true,
      unique: true,
    },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    gateHandoverOtp: { type: String, required: true, trim: true },
    gateOtpAttempts: { type: Number, default: 0, min: 0 },
    gateHandoverVerifiedAt: { type: Date, default: null },
    foodSafetyChecked: { type: Boolean, default: false },
    studentDeliveryPin: { type: String, required: true, trim: true },
    studentOtpAttempts: { type: Number, default: 0, min: 0 },
    studentDeliveryVerifiedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

const DeliveryHandoff = mongoose.model('DeliveryHandoff', deliveryHandoffSchema);
export default DeliveryHandoff;
