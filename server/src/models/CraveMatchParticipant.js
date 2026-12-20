import mongoose from 'mongoose';

const selectedItemSchema = new mongoose.Schema(
  {
    foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    qty: { type: Number, required: true, min: 1 },
  },
  { _id: false }
);

const craveMatchParticipantSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'CraveMatchRoom', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    role: {
      type: String,
      enum: ['HOST', 'MEMBER'],
      default: 'MEMBER',
    },
    isReady: { type: Boolean, default: false },
    isConfirmed: { type: Boolean, default: false },
    selectedItems: [selectedItemSchema],
    joinedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

craveMatchParticipantSchema.index({ roomId: 1, userId: 1 }, { unique: true });

const CraveMatchParticipant = mongoose.model('CraveMatchParticipant', craveMatchParticipantSchema);
export default CraveMatchParticipant;
