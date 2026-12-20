import mongoose from 'mongoose';

const hostelSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    name: { type: String, required: true, trim: true },
    code: { type: String, required: true, uppercase: true, trim: true },
    blockType: {
      type: String,
      enum: ['BOYS', 'GIRLS', 'COED'],
      default: 'COED',
    },
    gateDistanceMeters: { type: Number, default: 400, min: 50 },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

hostelSchema.index({ collegeId: 1, name: 1 }, { unique: true });

const Hostel = mongoose.model('Hostel', hostelSchema);
export default Hostel;
