import mongoose from 'mongoose';

const campusConfigurationSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true, unique: true },
    poolWindowMinutes: { type: Number, default: 15, min: 5, max: 60 },
    baseDeliveryFee: { type: Number, default: 40, min: 0 },
    discountedDeliveryFee: { type: Number, default: 15, min: 0 },
    freeDeliveryMinParticipants: { type: Number, default: 4, min: 2 },
    freeDeliveryMinSubtotal: { type: Number, default: 600, min: 100 },
    runnerMinPayout: { type: Number, default: 15, min: 10 },
    runnerMaxPayout: { type: Number, default: 20, min: 15 },
    delayThresholdMinutes: { type: Number, default: 15, min: 5 },
    operatingStartHour: { type: Number, default: 0, min: 0, max: 23 },
    operatingEndHour: { type: Number, default: 24, min: 1, max: 24 },
  },
  { timestamps: true }
);

const CampusConfiguration = mongoose.model('CampusConfiguration', campusConfigurationSchema);
export default CampusConfiguration;
