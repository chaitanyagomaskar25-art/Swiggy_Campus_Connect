import { Router } from 'express';
import { College, Hostel } from '../models/index.js';
import asyncHandler from '../utils/asyncHandler.js';
import { ensureCampusesExist } from '../services/campusBootstrapService.js';

const router = Router();

router.get(
  '/',
  asyncHandler(async (req, res) => {
    await ensureCampusesExist();
    const collegeFilter = { isActive: true };
    if (req.query.city) collegeFilter.city = req.query.city;

    const hostelFilter = { isActive: true };
    if (req.query.collegeId) hostelFilter.collegeId = req.query.collegeId;

    const [cities, colleges, hostels] = await Promise.all([
      College.distinct('city', { isActive: true }),
      College.find(collegeFilter).sort({ name: 1 }),
      Hostel.find(hostelFilter).sort({ name: 1 }),
    ]);

    res.status(200).json({
      success: true,
      data: { cities: cities.sort(), colleges, hostels },
    });
  })
);

router.get(
  '/cities',
  asyncHandler(async (_req, res) => {
    await ensureCampusesExist();
    const cities = await College.distinct('city', { isActive: true });
    res.status(200).json({
      success: true,
      data: { cities: cities.sort() },
    });
  })
);

router.get(
  '/colleges',
  asyncHandler(async (req, res) => {
    await ensureCampusesExist();
    const filter = { isActive: true };
    if (req.query.city) filter.city = req.query.city;
    const colleges = await College.find(filter).sort({ name: 1 });
    res.status(200).json({
      success: true,
      data: { colleges },
    });
  })
);

router.get(
  '/hostels',
  asyncHandler(async (req, res) => {
    await ensureCampusesExist();
    const filter = { isActive: true };
    if (req.query.collegeId) filter.collegeId = req.query.collegeId;
    const hostels = await Hostel.find(filter).sort({ name: 1 });
    res.status(200).json({
      success: true,
      data: { hostels },
    });
  })
);

export default router;
