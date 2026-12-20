import { Router } from 'express';
import {
  authorize,
  protect,
  requireVerifiedRunner,
} from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as runnerService from '../services/runnerService.js';

const router = Router();

router.use(protect);

router.post(
  '/onboard',
  authorize('STUDENT', 'RUNNER'),
  uploadDocument.single('idCard'),
  asyncHandler(async (req, res) => {
    const profile = await runnerService.onboardRunner(req.user, req.body, req.file);
    res.status(201).json({ success: true, data: { profile } });
  })
);

router.get(
  '/profile',
  asyncHandler(async (req, res) => {
    const profile = await runnerService.getRunnerProfile(req.user._id);
    res.status(200).json({ success: true, data: { profile } });
  })
);

// All routes below require an Admin-approved Campus Runner
router.use(authorize('RUNNER', 'ADMIN'), requireVerifiedRunner);

router.patch(
  '/availability',
  asyncHandler(async (req, res) => {
    const profile = await runnerService.toggleAvailability(
      req.runnerProfile,
      req.body.isOnline
    );
    res.status(200).json({ success: true, data: { profile } });
  })
);

router.get(
  '/tasks/available',
  asyncHandler(async (req, res) => {
    const tasks = await runnerService.listAvailableAssignments(req.runnerProfile);
    res.status(200).json({ success: true, data: { tasks } });
  })
);

router.get(
  '/tasks/my',
  asyncHandler(async (req, res) => {
    const tasks = await runnerService.listMyAssignments(req.runnerProfile);
    res.status(200).json({ success: true, data: { tasks } });
  })
);

router.post(
  '/tasks/:assignmentId/accept',
  asyncHandler(async (req, res) => {
    const assignment = await runnerService.acceptAssignment(
      req.params.assignmentId,
      req.runnerProfile
    );
    res.status(200).json({ success: true, data: { assignment } });
  })
);

router.post(
  '/tasks/:assignmentId/reject',
  asyncHandler(async (req, res) => {
    const assignment = await runnerService.rejectAssignment(
      req.params.assignmentId,
      req.runnerProfile
    );
    res.status(200).json({ success: true, data: { assignment } });
  })
);

router.post(
  '/tasks/:assignmentId/verify-gate-otp',
  asyncHandler(async (req, res) => {
    const result = await runnerService.verifyGateHandoverOtp(
      req.params.assignmentId,
      req.runnerProfile,
      req.body
    );
    res.status(200).json({ success: true, data: result });
  })
);

router.post(
  '/tasks/:assignmentId/out-for-hostel',
  asyncHandler(async (req, res) => {
    const assignment = await runnerService.markOutForHostel(
      req.params.assignmentId,
      req.runnerProfile
    );
    res.status(200).json({ success: true, data: { assignment } });
  })
);

router.post(
  '/tasks/:assignmentId/verify-student-otp',
  asyncHandler(async (req, res) => {
    const result = await runnerService.verifyStudentDeliveryOtp(
      req.params.assignmentId,
      req.runnerProfile,
      req.body
    );
    res.status(200).json({ success: true, data: result });
  })
);

router.get(
  '/earnings',
  asyncHandler(async (req, res) => {
    const data = await runnerService.getRunnerEarnings(req.runnerProfile, req.query);
    res.status(200).json({ success: true, data });
  })
);

export default router;
