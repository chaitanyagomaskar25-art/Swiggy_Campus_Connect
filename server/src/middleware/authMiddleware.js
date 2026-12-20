import { CampusRunner, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import asyncHandler from '../utils/asyncHandler.js';
import { verifyAccessToken } from '../utils/token.js';

export const protect = asyncHandler(async (req, _res, next) => {
  const authHeader = req.headers.authorization || '';
  if (!authHeader.startsWith('Bearer ')) {
    throw new ApiError(401, 'Authentication required');
  }

  const token = authHeader.slice(7).trim();
  let decoded;
  try {
    decoded = verifyAccessToken(token);
  } catch {
    throw new ApiError(401, 'Invalid or expired access token');
  }

  const user = await User.findById(decoded.sub)
    .populate('collegeId', 'name code city gates')
    .populate('hostelId', 'name code blockType');

  if (!user || !user.isActive) {
    throw new ApiError(401, 'User account not found or inactive');
  }

  req.user = user;
  if (user.role === 'RUNNER') {
    req.runnerProfile = await CampusRunner.findOne({ userId: user._id });
  }
  next();
});

export const authorize = (...roles) => (req, _res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    throw new ApiError(403, 'You do not have permission to access this resource');
  }
  next();
};

export const requireVerifiedStudent = (req, _res, next) => {
  if (req.user?.role === 'ADMIN') return next();
  if (req.user?.collegeVerificationStatus !== 'VERIFIED') {
    throw new ApiError(
      403,
      'College verification required. Please upload your college ID and wait for Admin approval.'
    );
  }
  next();
};

export const requireVerifiedRunner = asyncHandler(async (req, _res, next) => {
  if (req.user?.role === 'ADMIN') return next();
  const profile = req.runnerProfile || (await CampusRunner.findOne({ userId: req.user._id }));
  if (!profile || profile.verificationStatus !== 'VERIFIED') {
    throw new ApiError(
      403,
      'Runner access is disabled until an Admin approves your Campus Runner profile.'
    );
  }
  req.runnerProfile = profile;
  next();
});

export const requireOwnership = (getOwnerId) => asyncHandler(async (req, _res, next) => {
  if (req.user?.role === 'ADMIN') return next();
  const ownerId = await getOwnerId(req);
  if (!ownerId || ownerId.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You do not own this resource');
  }
  next();
});
