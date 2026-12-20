import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as paymentService from '../services/paymentService.js';

const router = Router();

router.use(protect);

router.get(
  '/config',
  asyncHandler(async (_req, res) => {
    res.status(200).json({ success: true, data: paymentService.getPaymentConfig() });
  })
);

router.get(
  '/ledger',
  asyncHandler(async (req, res) => {
    const result = await paymentService.getWalletLedger(req.user._id);
    res.status(200).json({ success: true, data: result });
  })
);

router.post(
  '/razorpay/create-order',
  asyncHandler(async (req, res) => {
    const result = await paymentService.createRazorpayOrder(req.user, req.body);
    res.status(201).json({ success: true, data: result });
  })
);

router.post(
  '/razorpay/verify',
  asyncHandler(async (req, res) => {
    const result = await paymentService.verifyRazorpayPayment(req.user, req.body);
    res.status(200).json({ success: true, data: result });
  })
);

export default router;
