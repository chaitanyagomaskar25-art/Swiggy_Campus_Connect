import mongoose from 'mongoose';

const restaurantSchema = new mongoose.Schema(
  {
    collegeId: { type: mongoose.Schema.Types.ObjectId, ref: 'College', required: true },
    name: { type: String, required: true, trim: true },
    cuisineTags: [{ type: String, trim: true }],
    rating: { type: Number, default: 4.2, min: 0, max: 5 },
    prepTimeMinutes: { type: Number, default: 20, min: 5 },
    isOpen: { type: Boolean, default: true },
    imageUrl: { type: String, default: '' },
  },
  { timestamps: true }
);

restaurantSchema.index({ collegeId: 1, isOpen: 1 });

const Restaurant = mongoose.model('Restaurant', restaurantSchema);
export default Restaurant;
