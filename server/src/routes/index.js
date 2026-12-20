import { Router } from 'express';
import healthRoutes from './healthRoutes.js';
import authRoutes from './authRoutes.js';
import campusRoutes from './campusRoutes.js';
import adminRoutes from './adminRoutes.js';
import catalogRoutes from './catalogRoutes.js';
import cartRoutes from './cartRoutes.js';
import antiCraveRoutes from './antiCraveRoutes.js';
import craveMatchRoutes from './craveMatchRoutes.js';
import poolRoutes from './poolRoutes.js';
import orderRoutes from './orderRoutes.js';
import paymentRoutes from './paymentRoutes.js';
import runnerRoutes from './runnerRoutes.js';
import delayShieldRoutes from './delayShieldRoutes.js';
import notificationRoutes from './notificationRoutes.js';

const router = Router();

router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/campuses', campusRoutes);
router.use('/admin', adminRoutes);
router.use('/cart', cartRoutes);
router.use('/anti-crave', antiCraveRoutes);
router.use('/crave-match', craveMatchRoutes);
router.use('/pools', poolRoutes);
router.use('/orders', orderRoutes);
router.use('/payments', paymentRoutes);
router.use('/runners', runnerRoutes);
router.use('/delay-shield', delayShieldRoutes);
router.use('/notifications', notificationRoutes);
router.use('/', catalogRoutes);

export default router;
