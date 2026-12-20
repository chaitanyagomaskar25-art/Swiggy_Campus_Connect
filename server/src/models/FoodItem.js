import mongoose from 'mongoose';

const foodItemSchema = new mongoose.Schema(
  {
    restaurantId: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
    name: { type: String, required: true, trim: true },
    description: { type: String, default: '', trim: true },
    price: { type: Number, required: true, min: 1 },
    imageUrl: { type: String, default: '' },
    prepTimeMinutes: { type: Number, default: 20, min: 5 },
    isVeg: { type: Boolean, default: true },
    isDeepFried: { type: Boolean, default: false },
    isHeavyGravy: { type: Boolean, default: false },
    isExtraSpicy: { type: Boolean, default: false },
    containsMaida: { type: Boolean, default: false },
    ingredientsList: [{ type: String, trim: true }],
    dataCompleteness: {
      type: String,
      enum: ['VERIFIED', 'INCOMPLETE'],
      default: 'VERIFIED',
    },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

foodItemSchema.index({ restaurantId: 1, isAvailable: 1, dataCompleteness: 1 });

const FoodItem = mongoose.model('FoodItem', foodItemSchema);
export default FoodItem;
