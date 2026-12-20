import mongoose from 'mongoose';

const craveMatchSwipeSchema = new mongoose.Schema(
  {
    roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'CraveMatchRoom', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    direction: {
      type: String,
      enum: ['LIKE', 'DISLIKE', 'SUPER_LIKE', 'PASS'],
      required: true,
    },
  },
  { timestamps: true }
);

craveMatchSwipeSchema.index({ roomId: 1, userId: 1, foodItemId: 1 }, { unique: true });

const CraveMatchSwipe = mongoose.model('CraveMatchSwipe', craveMatchSwipeSchema);
export default CraveMatchSwipe;
