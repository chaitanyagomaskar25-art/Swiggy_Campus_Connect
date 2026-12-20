import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as poolService from '../services/poolService.js';

const router = Router();

router.use(protect);

router.get(
  '/',
  asyncHandler(async (req, res) => {
    const pools = await poolService.listPools(req.user, req.query);
    res.status(200).json({ success: true, data: { pools } });
  })
);

router.post(
  '/',
  asyncHandler(async (req, res) => {
    const state = await poolService.createPool(req.user, req.body);
    res.status(201).json({ success: true, data: state });
  })
);

router.get(
  '/:poolCode',
  asyncHandler(async (req, res) => {
    const state = await poolService.getPoolState(req.params.poolCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/join',
  asyncHandler(async (req, res) => {
    const state = await poolService.joinPool(req.params.poolCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/items',
  asyncHandler(async (req, res) => {
    const state = await poolService.updateSubCart(req.params.poolCode, req.user, req.body);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/pay',
  asyncHandler(async (req, res) => {
    const state = await poolService.payParticipantShare(req.params.poolCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/extend',
  asyncHandler(async (req, res) => {
    const state = await poolService.extendPoolOnce(req.params.poolCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/finalize-unpaid',
  asyncHandler(async (req, res) => {
    const state = await poolService.removeUnpaidAndRecalculate(req.params.poolCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/:poolCode/convert-solo',
  asyncHandler(async (req, res) => {
    const result = await poolService.convertToSoloOrder(req.params.poolCode, req.user);
    res.status(201).json({ success: true, data: result });
  })
);

router.post(
  '/:poolCode/checkout',
  asyncHandler(async (req, res) => {
    const result = await poolService.checkoutPool(req.params.poolCode, req.user);
    res.status(201).json({ success: true, data: result });
  })
);

export default router;
