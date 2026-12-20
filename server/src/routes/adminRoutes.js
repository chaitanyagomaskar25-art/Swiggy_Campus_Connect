import { Router } from 'express';
import { CampusRunner, Order, User } from '../models/index.js';
import { authorize, protect } from '../middleware/authMiddleware.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import * as adminService from '../services/adminService.js';
import * as orderService from '../services/orderService.js';
import { emitRunnerUpdate, getIO } from '../services/socketService.js';

const router = Router();

router.use(protect, authorize('ADMIN'));

// 1 & 2. Student & Runner Verification Management
router.get(
  '/verifications',
  asyncHandler(async (req, res) => {
    const q = (req.query.q || '').trim();
    const studentFilter = { role: 'STUDENT' };
    if (req.query.status) studentFilter.collegeVerificationStatus = req.query.status;
    if (q) {
      const regex = new RegExp(q, 'i');
      studentFilter.$or = [{ name: regex }, { email: regex }];
    }

    const [students, runners] = await Promise.all([
      User.find(studentFilter)
        .populate('collegeId', 'name code')
        .populate('hostelId', 'name code')
        .sort({ createdAt: -1 }),
      CampusRunner.find()
        .populate('userId', 'name email collegeVerificationStatus')
        .populate('collegeId', 'name code')
        .populate('hostelId', 'name code')
        .sort({ createdAt: -1 }),
    ]);

    res.status(200).json({ success: true, data: { students, runners } });
  })
);

router.patch(
  '/verifications/students/:userId',
  asyncHandler(async (req, res) => {
    const { status, note = '' } = req.body;
    if (!['VERIFIED', 'REJECTED'].includes(status)) {
      throw new ApiError(400, 'status must be VERIFIED or REJECTED');
    }

    const user = await User.findByIdAndUpdate(
      req.params.userId,
      { $set: { collegeVerificationStatus: status, verificationNote: note } },
      { new: true }
    )
      .populate('collegeId', 'name code')
      .populate('hostelId', 'name code');

    if (!user) throw new ApiError(404, 'Student not found');

    const io = getIO();
    if (io) {
      io.to(`user:${user._id}`).emit('user:status_updated', {
        collegeVerificationStatus: user.collegeVerificationStatus,
      });
    }

    res.status(200).json({ success: true, data: { user } });
  })
);

router.patch(
  '/verifications/runners/:runnerId',
  asyncHandler(async (req, res) => {
    const { status } = req.body;
    if (!['VERIFIED', 'REJECTED', 'SUSPENDED'].includes(status)) {
      throw new ApiError(400, 'status must be VERIFIED, REJECTED, or SUSPENDED');
    }

    const runner = await CampusRunner.findByIdAndUpdate(
      req.params.runnerId,
      { $set: { verificationStatus: status } },
      { new: true }
    ).populate('userId', 'name email');

    if (!runner) throw new ApiError(404, 'Campus runner not found');
    if (status === 'VERIFIED' && runner.userId?._id) {
      await User.findByIdAndUpdate(runner.userId._id, { $set: { role: 'RUNNER' } });
    }

    emitRunnerUpdate(runner.collegeId, { runnerId: runner._id, verificationStatus: status });
    res.status(200).json({ success: true, data: { runner } });
  })
);

// 3, 4, 5, 6, 7. Colleges, Hostels, Gates, Pool Fees, Runner Payouts & DelayShield Config
router.get('/colleges', asyncHandler(async (_req, res) => {
  const data = await adminService.listCollegesAndHostels();
  res.status(200).json({ success: true, data });
}));

router.post('/colleges', asyncHandler(async (req, res) => {
  const college = await adminService.createCollege(req.body);
  res.status(201).json({ success: true, data: { college } });
}));

router.patch('/colleges/:id', asyncHandler(async (req, res) => {
  const college = await adminService.updateCollege(req.params.id, req.body);
  res.status(200).json({ success: true, data: { college } });
}));

router.delete('/colleges/:id', asyncHandler(async (req, res) => {
  const result = await adminService.deleteCollege(req.params.id);
  res.status(200).json({ success: true, data: result });
}));

router.post('/hostels', asyncHandler(async (req, res) => {
  const hostel = await adminService.createHostel(req.body);
  res.status(201).json({ success: true, data: { hostel } });
}));

router.patch('/hostels/:id', asyncHandler(async (req, res) => {
  const hostel = await adminService.updateHostel(req.params.id, req.body);
  res.status(200).json({ success: true, data: { hostel } });
}));

router.delete('/hostels/:id', asyncHandler(async (req, res) => {
  const result = await adminService.deleteHostel(req.params.id);
  res.status(200).json({ success: true, data: result });
}));

router.patch('/config/:collegeId', asyncHandler(async (req, res) => {
  const config = await adminService.updateCampusConfig(req.params.collegeId, req.body);
  res.status(200).json({ success: true, data: { config } });
}));

// 8 & 9. Restaurant, FoodItem & Anti-Crave Attribute Management
router.get('/restaurants', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const restaurants = await adminService.listAdminRestaurants(collegeId, req.query);
  res.status(200).json({ success: true, data: { restaurants } });
}));

router.post('/restaurants', asyncHandler(async (req, res) => {
  const collegeId = req.body.collegeId || req.user.collegeId?._id || req.user.collegeId;
  const restaurant = await adminService.createRestaurant(collegeId, req.body);
  res.status(201).json({ success: true, data: { restaurant } });
}));

router.patch('/restaurants/:id', asyncHandler(async (req, res) => {
  const restaurant = await adminService.updateRestaurant(req.params.id, req.body);
  res.status(200).json({ success: true, data: { restaurant } });
}));

router.delete('/restaurants/:id', asyncHandler(async (req, res) => {
  const result = await adminService.deleteRestaurant(req.params.id);
  res.status(200).json({ success: true, data: result });
}));

router.get('/foods', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const data = await adminService.listAdminFoods(collegeId, req.query);
  res.status(200).json({ success: true, data });
}));

router.post('/foods', asyncHandler(async (req, res) => {
  const food = await adminService.createFoodItem(req.body);
  res.status(201).json({ success: true, data: { food } });
}));

router.patch('/foods/:id', asyncHandler(async (req, res) => {
  const food = await adminService.updateFoodItem(req.params.id, req.body);
  res.status(200).json({ success: true, data: { food } });
}));

router.delete('/foods/:id', asyncHandler(async (req, res) => {
  const result = await adminService.deleteFoodItem(req.params.id);
  res.status(200).json({ success: true, data: result });
}));

// 10. Crave-Match & Campus Pool Monitoring
router.get('/monitoring', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const data = await adminService.getMonitoringOverview(collegeId);
  res.status(200).json({ success: true, data });
}));

// 11. Order & Delivery Simulator
router.get('/orders', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const filter = { collegeId };
  if (req.query.status) filter.status = req.query.status;
  if (req.query.q) filter.orderNumber = { $regex: new RegExp(req.query.q.trim(), 'i') };

  const orders = await Order.find(filter)
    .populate('restaurantId', 'name')
    .populate('hostelId', 'name')
    .populate('userId', 'name email')
    .sort({ createdAt: -1 })
    .limit(40);

  res.status(200).json({
    success: true,
    data: { orders, validTransitions: orderService.VALID_TRANSITIONS },
  });
}));

router.patch('/orders/:id/simulate-status', asyncHandler(async (req, res) => {
  const { status, note } = req.body;
  const order = await orderService.simulateOrderStatus(req.params.id, status, note);
  res.status(200).json({ success: true, data: { order } });
}));

// 13. Notifications & Audit Logs
router.get('/audit-notifications', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const data = await adminService.getAuditAndNotifications(collegeId);
  res.status(200).json({ success: true, data });
}));

router.post('/notifications/broadcast', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const result = await adminService.broadcastNotification(collegeId, req.body);
  res.status(201).json({ success: true, data: result });
}));

// 14. Pilot Analytics
router.get('/analytics', asyncHandler(async (req, res) => {
  const collegeId = req.user.collegeId?._id || req.user.collegeId;
  const analytics = await adminService.getPilotAnalytics(collegeId);
  res.status(200).json({ success: true, data: { analytics } });
}));

export default router;
