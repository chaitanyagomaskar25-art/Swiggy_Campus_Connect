import { FoodItem, Restaurant } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

export const listRestaurants = async (user, query = {}) => {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(24, Math.max(1, Number(query.limit) || 6));
  const skip = (page - 1) * limit;

  const filter = {
    collegeId: query.collegeId || user.collegeId?._id || user.collegeId,
  };

  if (query.isOpen === 'true') filter.isOpen = true;
  if (query.cuisine) {
    filter.cuisineTags = { $regex: new RegExp(query.cuisine.trim(), 'i') };
  }
  if (query.q) {
    const regex = new RegExp(query.q.trim(), 'i');
    filter.$or = [{ name: regex }, { cuisineTags: regex }];
  }

  const sortMap = {
    rating: { rating: -1, name: 1 },
    prepTime: { prepTimeMinutes: 1, rating: -1 },
    name: { name: 1 },
  };
  const sortOrder = sortMap[query.sort] || sortMap.rating;

  const [restaurants, total] = await Promise.all([
    Restaurant.find(filter).sort(sortOrder).skip(skip).limit(limit),
    Restaurant.countDocuments(filter),
  ]);

  const allCollegeRestaurants = await Restaurant.find({ collegeId: filter.collegeId }).select(
    'cuisineTags'
  );
  const categories = [...new Set(allCollegeRestaurants.flatMap((r) => r.cuisineTags || []))].sort();

  return {
    restaurants,
    categories,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getRestaurantWithMenu = async (restaurantId, query = {}) => {
  const restaurant = await Restaurant.findById(restaurantId).populate('collegeId', 'name code');
  if (!restaurant) throw new ApiError(404, 'Restaurant not found');

  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 12));
  const skip = (page - 1) * limit;

  const foodFilter = { restaurantId: restaurant._id, isAvailable: true };
  if (query.isVeg === 'true') foodFilter.isVeg = true;
  if (query.maxPrice) foodFilter.price = { $lte: Number(query.maxPrice) };
  if (query.q) {
    const regex = new RegExp(query.q.trim(), 'i');
    foodFilter.$or = [{ name: regex }, { description: regex }];
  }

  const [items, total] = await Promise.all([
    FoodItem.find(foodFilter).sort({ name: 1 }).skip(skip).limit(limit),
    FoodItem.countDocuments(foodFilter),
  ]);

  return {
    restaurant,
    items,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    },
  };
};

export const getFoodItemDetail = async (foodId) => {
  const food = await FoodItem.findById(foodId).populate(
    'restaurantId',
    'name cuisineTags rating prepTimeMinutes isOpen'
  );
  if (!food) throw new ApiError(404, 'Food item not found');
  return food;
};
