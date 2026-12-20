import { FoodItem, Restaurant, UserPreference } from '../models/index.js';
import ApiError from '../utils/ApiError.js';

const DELIVERY_BUFFER_MINS = 10;

export const BUILTIN_MOOD_PRESETS = [
  {
    id: 'exam-night-light',
    name: 'Exam Night Light',
    description: 'Clean, light meals that keep you sharp without food coma.',
    exclusions: ['No Deep-Fried', 'No Heavy Gravy', 'No Maida'],
    maxPrice: 200,
    maxTime: 30,
    strictVerifiedOnly: true,
    isBuiltIn: true,
  },
  {
    id: 'month-end-budget',
    name: 'Month-End Budget',
    description: 'Pocket-friendly campus picks under ₹150.',
    exclusions: [],
    maxPrice: 150,
    maxTime: 40,
    strictVerifiedOnly: false,
    isBuiltIn: true,
  },
  {
    id: 'quick-between-classes',
    name: 'Quick Between Classes',
    description: 'Fast prep dishes delivered in 25 mins or less.',
    exclusions: ['No Heavy Gravy'],
    maxPrice: 220,
    maxTime: 25,
    strictVerifiedOnly: true,
    isBuiltIn: true,
  },
  {
    id: 'late-night-cravings',
    name: 'Late-Night Cravings',
    description: 'Gentle on the stomach past midnight.',
    exclusions: ['No Extra Spicy'],
    maxPrice: 250,
    maxTime: 35,
    strictVerifiedOnly: false,
    isBuiltIn: true,
  },
];

export const filterAntiCraveDishes = async (user, query = {}) => {
  const collegeId = user.collegeId?._id || user.collegeId;
  const openRestaurants = await Restaurant.find({ collegeId, isOpen: true }).select('_id');
  const restaurantIds = openRestaurants.map((r) => r._id);

  const filter = {
    restaurantId: { $in: restaurantIds },
    isAvailable: true,
  };

  if (query.excludeDeepFried === 'true') filter.isDeepFried = false;
  if (query.excludeHeavyGravy === 'true') filter.isHeavyGravy = false;
  if (query.excludeExtraSpicy === 'true') filter.isExtraSpicy = false;
  if (query.excludeMaida === 'true') filter.containsMaida = false;

  if (query.maxPrice !== undefined && query.maxPrice !== '') {
    const maxPrice = Number(query.maxPrice);
    if (Number.isFinite(maxPrice) && maxPrice > 0) {
      filter.price = { $lte: maxPrice };
    }
  }

  if (query.maxTotalTimeMins !== undefined && query.maxTotalTimeMins !== '') {
    const maxTotal = Number(query.maxTotalTimeMins);
    if (Number.isFinite(maxTotal) && maxTotal > 0) {
      filter.prepTimeMinutes = { $lte: Math.max(1, maxTotal - DELIVERY_BUFFER_MINS) };
    }
  }

  const strictVerifiedOnly = query.strictVerifiedOnly === 'true';
  if (strictVerifiedOnly) {
    filter.dataCompleteness = 'VERIFIED';
    filter['ingredientsList.0'] = { $exists: true };
  }

  const matched = await FoodItem.find(filter)
    .populate('restaurantId', 'name cuisineTags rating prepTimeMinutes')
    .sort({ price: 1, name: 1 })
    .lean();

  const enriched = matched.map((item) => ({
    ...item,
    totalTimeMins: (item.prepTimeMinutes || 15) + DELIVERY_BUFFER_MINS,
  }));

  const verifiedDishes = enriched.filter(
    (d) => d.dataCompleteness === 'VERIFIED' && (d.ingredientsList?.length || 0) > 0
  );
  const unverifiedDishes = strictVerifiedOnly
    ? []
    : enriched.filter(
        (d) => d.dataCompleteness !== 'VERIFIED' || (d.ingredientsList?.length || 0) === 0
      );

  return {
    verifiedDishes,
    unverifiedDishes,
    totalCount: verifiedDishes.length + unverifiedDishes.length,
    strictVerifiedOnly,
  };
};

export const getPresets = async (userId) => {
  const pref = await UserPreference.findOne({ userId });
  return {
    builtInPresets: BUILTIN_MOOD_PRESETS,
    customPresets: pref?.savedMoods || [],
  };
};

export const saveCustomPreset = async (
  userId,
  { name, exclusions = [], maxPrice = null, maxTime = null, strictVerifiedOnly = false }
) => {
  if (!name || !name.trim()) {
    throw new ApiError(400, 'Preset name is required');
  }

  let pref = await UserPreference.findOne({ userId });
  if (!pref) {
    pref = await UserPreference.create({ userId, savedMoods: [] });
  }

  const duplicate = pref.savedMoods.some(
    (m) => m.name.toLowerCase() === name.trim().toLowerCase()
  );
  if (duplicate) {
    throw new ApiError(409, 'A custom preset with this name already exists');
  }

  pref.savedMoods.push({
    name: name.trim(),
    exclusions,
    maxPrice: maxPrice ? Number(maxPrice) : null,
    maxTime: maxTime ? Number(maxTime) : null,
    strictVerifiedOnly: Boolean(strictVerifiedOnly),
  });
  await pref.save();

  return pref.savedMoods[pref.savedMoods.length - 1];
};

export const updateCustomPreset = async (
  userId,
  presetId,
  { name, exclusions, maxPrice, maxTime, strictVerifiedOnly }
) => {
  const pref = await UserPreference.findOne({ userId });
  if (!pref) throw new ApiError(404, 'User preferences not found');

  const preset = pref.savedMoods.id(presetId);
  if (!preset) throw new ApiError(404, 'Custom preset not found');

  if (name !== undefined) {
    if (!name.trim()) throw new ApiError(400, 'Preset name cannot be empty');
    preset.name = name.trim();
  }
  if (exclusions !== undefined) preset.exclusions = exclusions;
  if (maxPrice !== undefined) preset.maxPrice = maxPrice ? Number(maxPrice) : null;
  if (maxTime !== undefined) preset.maxTime = maxTime ? Number(maxTime) : null;
  if (strictVerifiedOnly !== undefined) preset.strictVerifiedOnly = Boolean(strictVerifiedOnly);

  await pref.save();
  return preset;
};

export const deleteCustomPreset = async (userId, presetId) => {
  const pref = await UserPreference.findOne({ userId });
  if (!pref) throw new ApiError(404, 'User preferences not found');

  const preset = pref.savedMoods.id(presetId);
  if (!preset) throw new ApiError(404, 'Custom preset not found');

  preset.deleteOne();
  await pref.save();
  return { deletedId: presetId };
};
