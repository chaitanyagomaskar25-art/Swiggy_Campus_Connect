import { Router } from 'express';
import { protect } from '../middleware/authMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as craveMatchService from '../services/craveMatchService.js';

const router = Router();

router.use(protect);

router.post(
  '/rooms',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.createRoom(req.user);
    res.status(201).json({ success: true, data: state });
  })
);

router.get(
  '/rooms/:roomCode',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.buildRoomState(req.params.roomCode, req.user._id);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/join',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.joinRoom(req.params.roomCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/leave',
  asyncHandler(async (req, res) => {
    const result = await craveMatchService.leaveRoom(req.params.roomCode, req.user);
    res.status(200).json({ success: true, data: result });
  })
);

router.post(
  '/rooms/:roomCode/ready',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.toggleReady(
      req.params.roomCode,
      req.user,
      req.body.isReady
    );
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/start',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.startSwiping(req.params.roomCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/swipe',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.submitSwipe(req.params.roomCode, req.user, req.body);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/finalize',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.finalizeTieBreaker(req.params.roomCode, req.user);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/confirm-items',
  asyncHandler(async (req, res) => {
    const state = await craveMatchService.confirmItems(req.params.roomCode, req.user, req.body);
    res.status(200).json({ success: true, data: state });
  })
);

router.post(
  '/rooms/:roomCode/checkout',
  asyncHandler(async (req, res) => {
    const result = await craveMatchService.checkoutRoom(req.params.roomCode, req.user);
    res.status(201).json({ success: true, data: result });
  })
);

export default router;
