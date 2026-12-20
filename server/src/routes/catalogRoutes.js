import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as catalogService from '../services/catalogService.js';

const router = Router();

router.get(
  '/restaurants',
  protect,
  asyncHandler(async (req, res) => {
    const result = await catalogService.listRestaurants(req.user, req.query);
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/restaurants/:id',
  protect,
  asyncHandler(async (req, res) => {
    const result = await catalogService.getRestaurantWithMenu(req.params.id, req.query);
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/foods/:id',
  protect,
  asyncHandler(async (req, res) => {
    const food = await catalogService.getFoodItemDetail(req.params.id);
    res.status(200).json({ success: true, data: { food } });
  })
);

export default router;
