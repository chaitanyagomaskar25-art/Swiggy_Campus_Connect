import mongoose from 'mongoose';

const deliveryAssignmentSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true, unique: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    runnerId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusRunner', default: null },
    rejectedByRunnerIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'CampusRunner' }],
    pickupGate: { type: String, required: true, trim: true },
    dropHostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
    status: {
      type: String,
      enum: ['AVAILABLE', 'ASSIGNED', 'ACCEPTED', 'COLLECTED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED'],
      default: 'AVAILABLE',
    },
    payoutAmount: { type: Number, required: true, min: 10 },
    assignedAt: { type: Date, default: null },
    deliveredAt: { type: Date, default: null },
  },
  { timestamps: true }
);

deliveryAssignmentSchema.index({ collegeId: 1, status: 1 });
deliveryAssignmentSchema.index({ runnerId: 1, status: 1 });

const DeliveryAssignment = mongoose.model('DeliveryAssignment', deliveryAssignmentSchema);
export default DeliveryAssignment;
