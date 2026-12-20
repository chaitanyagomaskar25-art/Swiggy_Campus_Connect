import mongoose from 'mongoose';

const delayEventSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    eventType: {
      type: String,
      enum: ['ETA_BREACH', 'GATE_WAIT', 'STATIONARY_PARTNER', 'DAMAGED_FOOD'],
      required: true,
    },
    safeReason: {
      type: String,
      enum: [
        'HEAVY_GATE_TRAFFIC',
        'RESTAURANT_PREP_BACKLOG',
        'WEATHER_HOLD',
        'CAMPUS_SECURITY_CHECK',
        'OTHER',
      ],
      default: 'OTHER',
    },
    delayMinutes: { type: Number, default: 0, min: 0 },
    approximateZone: { type: String, default: 'Campus Main Gate Approach' },
    isMoving: { type: Boolean, default: false },
    isStationaryConfirmed: { type: Boolean, default: false },
    safetyConfirmed: { type: Boolean, default: false },
    detectedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

delayEventSchema.index({ orderId: 1, createdAt: -1 });

const DelayEvent = mongoose.model('DelayEvent', delayEventSchema);
export default DelayEvent;
