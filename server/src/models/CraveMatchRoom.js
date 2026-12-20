import mongoose from 'mongoose';

const craveMatchRoomSchema = new mongoose.Schema(
  {
    roomCode: { type: String, required: true, unique: true, uppercase: true, trim: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
    hostUserId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    status: {
      type: String,
      enum: ['OPEN', 'WAITING', 'SWIPING', 'MATCHED', 'LOCKED', 'CONVERTED', 'EXPIRED'],
      default: 'WAITING',
    },
    matchType: {
      type: String,
      enum: ['NONE', 'UNANIMOUS', 'MAJORITY_60', 'TIE_BREAKER_TOP3'],
      default: 'NONE',
    },
    matchedFoodItemIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' }],
    convertedOrderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', default: null },
    convertedPoolId: { type: mongoose.Schema.Types.ObjectId, ref: 'CampusPool', default: null },
    expiresAt: { type: Date, required: true },
  },
  { timestamps: true }
);

craveMatchRoomSchema.index({ collegeId: 1, status: 1 });

const CraveMatchRoom = mongoose.model('CraveMatchRoom', craveMatchRoomSchema);
export default CraveMatchRoom;
