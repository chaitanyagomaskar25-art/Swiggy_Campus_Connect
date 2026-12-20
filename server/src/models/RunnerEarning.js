import mongoose from 'mongoose';

const runnerEarningSchema = new mongoose.Schema(
  {
    runnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusRunner', required: true },
    assignmentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'DeliveryAssignment',
      required: true,
      unique: true,
    },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    amount: { type: Number, required: true, min: 1 },
    status: {
      type: String,
      enum: ['PENDING', 'CREDITED', 'REVERSED'],
      default: 'CREDITED',
    },
    creditedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

runnerEarningSchema.index({ runnerId: 1, createdAt: -1 });

const RunnerEarning = mongoose.model('RunnerEarning', runnerEarningSchema);
export default RunnerEarning;
