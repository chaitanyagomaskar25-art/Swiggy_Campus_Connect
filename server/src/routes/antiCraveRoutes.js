import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as antiCraveService from '../services/antiCraveService.js';

const router = Router();

router.use(protect);

router.get(
  '/dishes',
  asyncHandler(async (req, res) => {
    const result = await antiCraveService.filterAntiCraveDishes(req.user, req.query);
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/presets',
  asyncHandler(async (req, res) => {
    const result = await antiCraveService.getPresets(req.user._id);
    res.status(200).json({ success: true, data: result });
  })
);

router.post(
  '/presets',
  asyncHandler(async (req, res) => {
    const preset = await antiCraveService.saveCustomPreset(req.user._id, req.body);
    res.status(201).json({ success: true, data: { preset } });
  })
);

router.patch(
  '/presets/:presetId',
  asyncHandler(async (req, res) => {
    const preset = await antiCraveService.updateCustomPreset(
      req.user._id,
      req.params.presetId,
      req.body
    );
    res.status(200).json({ success: true, data: { preset } });
  })
);

router.delete(
  '/presets/:presetId',
  asyncHandler(async (req, res) => {
    const result = await antiCraveService.deleteCustomPreset(req.user._id, req.params.presetId);
    res.status(200).json({ success: true, data: result });
  })
);

export default router;
