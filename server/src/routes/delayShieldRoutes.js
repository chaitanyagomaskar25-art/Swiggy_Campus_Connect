import { Router } from 'express';
import { authorize, protect } from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as delayShieldService from '../services/delayShieldService.js';

const router = Router();

router.use(protect);

router.post(
  '/check-sla',
  authorize('ADMIN'),
  asyncHandler(async (_req, res) => {
    const triggeredCount = await delayShieldService.checkActiveOrdersSla();
    res.status(200).json({ success: true, data: { triggeredCount } });
  })
);

router.get(
  '/admin/tickets',
  authorize('ADMIN'),
  asyncHandler(async (_req, res) => {
    const tickets = await delayShieldService.listAdminTickets();
    res.status(200).json({ success: true, data: { tickets } });
  })
);

router.patch(
  '/tickets/:ticketId/review',
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    const result = await delayShieldService.reviewTicket(
      req.params.ticketId,
      req.user,
      req.body
    );
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/orders/:orderId',
  asyncHandler(async (req, res) => {
    const data = await delayShieldService.getOrderDelayShield(req.params.orderId, req.user);
    res.status(200).json({ success: true, data });
  })
);

router.post(
  '/orders/:orderId/safe-status',
  authorize('RUNNER', 'ADMIN'),
  uploadDocument.single('photo'),
  asyncHandler(async (req, res) => {
    const data = await delayShieldService.submitSafeStatusUpdate(
      req.params.orderId,
      req.user,
      req.body,
      req.file
    );
    res.status(201).json({ success: true, data });
  })
);

router.post(
  '/orders/:orderId/complaints',
  uploadDocument.single('photo'),
  asyncHandler(async (req, res) => {
    const data = await delayShieldService.createComplaint(
      req.params.orderId,
      req.user,
      req.body,
      req.file
    );
    res.status(201).json({ success: true, data });
  })
);

export default router;
