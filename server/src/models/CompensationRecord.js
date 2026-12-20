import mongoose from 'mongoose';

const auditEntrySchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const compensationRecordSchema = new mongoose.Schema(
  {
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'SupportTicket',
      required: true,
      unique: true,
    },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    compensationType: {
      type: String,
      enum: [
        'SWIGGY_MONEY',
        'FEE_REFUND',
        'DISCOUNT_COUPON',
        'FAST_SUPPORT_RESOLUTION',
        'NONE',
      ],
      required: true,
    },
    amount: { type: Number, default: 0, min: 0 },
    status: {
      type: String,
      enum: ['PENDING', 'CREDITED', 'REJECTED'],
      default: 'PENDING',
    },
    idempotencyKey: { type: String, unique: true, sparse: true },
    auditHistory: [auditEntrySchema],
  },
  { timestamps: true }
);

compensationRecordSchema.index({ userId: 1, createdAt: -1 });

const CompensationRecord = mongoose.model('CompensationRecord', compensationRecordSchema);
export default CompensationRecord;
