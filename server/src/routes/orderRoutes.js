import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as orderService from '../services/orderService.js';

const router = Router();

router.use(protect);

router.post(
  '/solo',
  asyncHandler(async (req, res) => {
    const order = await orderService.placeSoloOrder(req.user, req.body);
    res.status(201).json({ success: true, data: { order } });
  })
);

router.get(
  '/my',
  asyncHandler(async (req, res) => {
    const result = await orderService.getMyOrders(req.user._id, req.query);
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const result = await orderService.getOrderDetail(req.params.id, req.user);
    res.status(200).json({ success: true, data: result });
  })
);

router.post(
  '/:id/cancel',
  asyncHandler(async (req, res) => {
    const order = await orderService.cancelOrder(req.params.id, req.user, req.body.reason);
    res.status(200).json({ success: true, data: { order } });
  })
);

export default router;
