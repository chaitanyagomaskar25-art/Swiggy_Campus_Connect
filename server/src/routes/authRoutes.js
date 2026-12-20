import { Router } from 'express';
import {
  getMe,
  login,
  logout,
  refresh,
  register,
  updateMe,
  uploadVerificationDocument,
  verifiedRunnerCheck,
  verifiedStudentCheck,
} from '../controllers/authController.js';
import {
  authorize,
  protect,
  requireVerifiedRunner,
  requireVerifiedStudent,
} from '../middleware/authMiddleware.js';
import { uploadDocument } from '../middleware/uploadMiddleware.js';

const router = Router();

router.post('/register', register);
router.post('/login', login);
router.post('/refresh', refresh);
router.post('/logout', logout);

router.get('/me', protect, getMe);
router.patch('/me', protect, updateMe);
router.post(
  '/verification-document',
  protect,
  authorize('STUDENT', 'RUNNER'),
  uploadDocument.single('document'),
  uploadVerificationDocument
);

router.get(
  '/student-restricted-check',
  protect,
  authorize('STUDENT'),
  requireVerifiedStudent,
  verifiedStudentCheck
);

router.get(
  '/runner-restricted-check',
  protect,
  authorize('RUNNER'),
  requireVerifiedRunner,
  verifiedRunnerCheck
);

export default router;
