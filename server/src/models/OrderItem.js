import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    orderId: { type: mongoose.Schema.Types.ObjectId, ref: 'Order', required: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    foodItemId: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
    itemNameSnapshot: { type: String, required: true, trim: true },
    unitPriceSnapshot: { type: Number, required: true, min: 1 },
    quantity: { type: Number, required: true, min: 1 },
    lineTotal: { type: Number, required: true, min: 1 },
  },
  { timestamps: true }
);

orderItemSchema.index({ orderId: 1 });

const OrderItem = mongoose.model('OrderItem', orderItemSchema);
export default OrderItem;
