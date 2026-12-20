import mongoose from 'mongoose';

const evidenceFileSchema = new mongoose.Schema(
  {
    uploadedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    entityType: {
      type: String,
      enum: ['DELAY_EVENT', 'SUPPORT_TICKET', 'RUNNER_ID'],
      required: true,
    },
    entityId: { type: mongoose.Schema.Types.ObjectId, required: true },
    fileUrl: { type: String, required: true },
    publicId: { type: String, default: null },
    storageProvider: {
      type: String,
      enum: ['CLOUDINARY', 'LOCAL'],
      default: 'LOCAL',
    },
    mimeType: { type: String, default: 'image/jpeg' },
  },
  { timestamps: true }
);

evidenceFileSchema.index({ entityType: 1, entityId: 1 });

const EvidenceFile = mongoose.model('EvidenceFile', evidenceFileSchema);
export default EvidenceFile;
