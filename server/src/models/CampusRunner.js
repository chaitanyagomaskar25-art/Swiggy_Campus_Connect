import mongoose from 'mongoose';

const campusRunnerSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    hostelId: { type: mongoose.Schema.Types.ObjectId, ref: 'Hostel', required: true },
    studentIdNumber: { type: String, required: true, unique: true, trim: true },
    idCardImageUrl: { type: String, required: true },
    emergencyContact: {
      name: { type: String, default: '', trim: true },
      phone: { type: String, default: '', trim: true },
    },
    preferredHostelZones: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Hostel' }],
    safetyAgreementAccepted: { type: Boolean, default: false },
    maxActiveParcels: { type: Number, default: 3, min: 1, max: 5 },
    verificationStatus: {
      type: String,
      enum: ['PENDING', 'VERIFIED', 'REJECTED', 'SUSPENDED'],
      default: 'PENDING',
    },
    isOnline: { type: Boolean, default: false },
    totalDeliveries: { type: Number, default: 0, min: 0 },
    rating: { type: Number, default: 5.0, min: 1, max: 5 },
  },
  { timestamps: true }
);

campusRunnerSchema.index({ collegeId: 1, verificationStatus: 1, isOnline: 1 });

const CampusRunner = mongoose.model('CampusRunner', campusRunnerSchema);
export default CampusRunner;
