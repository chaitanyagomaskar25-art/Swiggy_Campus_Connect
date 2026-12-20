import mongoose from 'mongoose';

const supportTicketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: String, required: true, unique: true, uppercase: true, trim: true },
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    delayEventId: { type: mongoose.Schema.Types.ObjectId, ref: 'DelayEvent', default: null },
    category: {
      type: String,
      enum: ['DELAY', 'DAMAGED_ITEM', 'MISSING_ITEM', 'PAYMENT', 'RUNNER_ISSUE'],
      required: true,
    },
    description: { type: String, required: true, trim: true },
    status: {
      type: String,
      enum: ['OPEN', 'IN_REVIEW', 'HUMAN_REVIEW', 'DISPUTED', 'RESOLVED', 'REJECTED'],
      default: 'OPEN',
    },
    reviewedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    resolutionNote: { type: String, default: '' },
  },
  { timestamps: true }
);

supportTicketSchema.index({ status: 1, createdAt: -1 });
supportTicketSchema.index({ userId: 1, createdAt: -1 });

const SupportTicket = mongoose.model('SupportTicket', supportTicketSchema);
export default SupportTicket;
