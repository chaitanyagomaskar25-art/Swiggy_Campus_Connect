import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    poolId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusPool', default: null },
    amount: { type: Number, required: true, min: 1 },
    method: {
      type: String,
      enum: ['SWIGGY_MONEY', 'RAZORPAY_TEST', 'UPI_SIMULATED'],
      required: true,
    },
    purpose: {
      type: String,
      enum: ['ORDER_PAYMENT', 'SPLIT_PAYMENT', 'WALLET_TOPUP'],
      required: true,
    },
    status: {
      type: String,
      enum: ['CREATED', 'SUCCESS', 'FAILED', 'REFUNDED'],
      default: 'CREATED',
    },
    gatewayOrderId: { type: String, default: null },
    gatewayPaymentId: { type: String, default: null },
    idempotencyKey: { type: String, unique: true, sparse: true },
  },
  { timestamps: true }
);

paymentSchema.index({ userId: 1, createdAt: -1 });

const Payment = mongoose.model('Payment', paymentSchema);
export default Payment;
