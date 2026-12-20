import { Cart, FoodItem } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export const calculateCartPricing = (items = []) => {
  const subtotal = items.reduce(
    (sum, entry) => sum + (entry.foodItemId?.price || 0) * entry.qty,
    0
  );
  if (subtotal === 0) {
    return { subtotal: 0, gst: 0, packagingFee: 0, deliveryFee: 0, totalAmount: 0 };
  }
  const gst = Math.round(subtotal * 0.05);
  const packagingFee = 15;
  const deliveryFee = subtotal >= 500 ? 0 : 40;
  const totalAmount = subtotal + gst + packagingFee + deliveryFee;

  return { subtotal, gst, packagingFee, deliveryFee, totalAmount };
};

const formatPopulatedCart = async (userId) => {
  const cart = await Cart.findOne({ userId })
    .populate('restaurantId', 'name cuisineTags rating prepTimeMinutes isOpen')
    .populate('items.foodItemId', 'name price imageUrl isVeg prepTimeMinutes dataCompleteness');

  if (!cart) {
    return {
      restaurant: null,
      items: [],
      pricing: calculateCartPricing([]),
    };
  }

  const validItems = cart.items.filter((i) => i.foodItemId);
  return {
    restaurant: cart.restaurantId,
    items: validItems.map((i) => ({
      foodItem: i.foodItemId,
      qty: i.qty,
      lineTotal: i.foodItemId.price * i.qty,
    })),
    pricing: calculateCartPricing(validItems),
  };
};

export const getCart = async (userId) => formatPopulatedCart(userId);

export const addItemToCart = async (userId, { foodItemId, qty = 1, replaceCart = false }) => {
  const food = await FoodItem.findById(foodItemId);
  if (!food || !food.isAvailable) {
    throw new ApiError(404, 'Food item not available');
  }

  const quantity = Math.max(1, Number(qty) || 1);
  let cart = await Cart.findOne({ userId });

  if (!cart) {
    cart = await Cart.create({
      userId,
      restaurantId: food.restaurantId,
      items: [{ foodItemId: food._id, qty: quantity }],
    });
    return formatPopulatedCart(userId);
  }

  const sameRestaurant =
    !cart.restaurantId || cart.restaurantId.toString() === food.restaurantId.toString();

  if (!sameRestaurant && cart.items.length > 0 && !replaceCart) {
    throw new ApiError(
      409,
      'Your cart contains items from another restaurant. Clear or replace cart to add this item.'
    );
  }

  if (!sameRestaurant && replaceCart) {
    cart.restaurantId = food.restaurantId;
    cart.items = [{ foodItemId: food._id, qty: quantity }];
  } else {
    cart.restaurantId = food.restaurantId;
    const existing = cart.items.find((i) => i.foodItemId.toString() === food._id.toString());
    if (existing) {
      existing.qty += quantity;
    } else {
      cart.items.push({ foodItemId: food._id, qty: quantity });
    }
  }

  await cart.save();
  return formatPopulatedCart(userId);
};

export const updateCartItemQty = async (userId, foodItemId, qty) => {
  const cart = await Cart.findOne({ userId });
  if (!cart) throw new ApiError(404, 'Cart is empty');

  const nextQty = Number(qty);
  if (nextQty <= 0) {
    cart.items = cart.items.filter((i) => i.foodItemId.toString() !== foodItemId);
  } else {
    const existing = cart.items.find((i) => i.foodItemId.toString() === foodItemId);
    if (!existing) throw new ApiError(404, 'Item not found in cart');
    existing.qty = nextQty;
  }

  if (cart.items.length === 0) {
    cart.restaurantId = null;
  }

  await cart.save();
  return formatPopulatedCart(userId);
};

export const removeCartItem = async (userId, foodItemId) =>
  updateCartItemQty(userId, foodItemId, 0);

export const clearCart = async (userId) => {
  await Cart.findOneAndUpdate(
    { userId },
    { $set: { restaurantId: null, items: [] } },
    { upsert: true }
  );
  return formatPopulatedCart(userId);
};
