import mongoose from 'mongoose';

const savedMoodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    exclusions: [{ type: String, trim: true }],
    maxPrice: { type: Number, default: null },
    maxTime: { type: Number, default: null },
    strictVerifiedOnly: { type: Boolean, default: false },
  },
  { _id: true }
);

const userPreferenceSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    defaultExclusions: [{ type: String, trim: true }],
    maxBudget: { type: Number, default: null, min: 1 },
    maxPrepTime: { type: Number, default: null, min: 5 },
    savedMoods: [savedMoodSchema],
  },
  { timestamps: true }
);

const UserPreference = mongoose.model('UserPreference', userPreferenceSchema);
export default UserPreference;
