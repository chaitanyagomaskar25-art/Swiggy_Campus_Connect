import { CampusRunner, College, EvidenceFile, Hostel, User } from '../models/index.js';
import ApiError from '../utils/ApiError.js';
import {
  hashToken,
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} from '../utils/token.js';
import { uploadToStorage } from './cloudinaryService.js';

const populateUserQuery = (query) =>
  query
    .populate('collegeId', 'name code city gates')
    .populate('hostelId', 'name code blockType');

const issueTokenPair = async (user) => {
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  await User.findByIdAndUpdate(user._id, {
    $set: { refreshTokenHash: hashToken(refreshToken) },
  });
  return { accessToken, refreshToken };
};

export const registerUser = async ({
  name,
  email,
  password,
  role = 'STUDENT',
  collegeId,
  hostelId,
  roomNumber = '',
  phone = '',
  studentIdNumber = '',
}) => {
  if (!name || !email || !password || !collegeId || !hostelId) {
    throw new ApiError(400, 'name, email, password, collegeId, and hostelId are required');
  }
  if (password.length < 6) {
    throw new ApiError(400, 'Password must be at least 6 characters');
  }

  const normalizedRole = role === 'RUNNER' ? 'RUNNER' : 'STUDENT';
  const existing = await User.findOne({ email: email.toLowerCase().trim() });
  if (existing) {
    throw new ApiError(409, 'An account with this email already exists');
  }

  const [college, hostel] = await Promise.all([
    College.findById(collegeId),
    Hostel.findOne({ _id: hostelId, collegeId }),
  ]);
  if (!college) throw new ApiError(404, 'Selected college not found');
  if (!hostel) throw new ApiError(400, 'Selected hostel does not belong to the chosen college');

  const user = await User.create({
    name: name.trim(),
    email: email.toLowerCase().trim(),
    passwordHash: password,
    role: normalizedRole,
    collegeId,
    hostelId,
    roomNumber,
    phone,
    collegeVerificationStatus: 'UNVERIFIED',
  });

  if (normalizedRole === 'RUNNER') {
    await CampusRunner.create({
      userId: user._id,
      collegeId,
      hostelId,
      studentIdNumber: studentIdNumber || `RUN-${Date.now().toString().slice(-6)}`,
      idCardImageUrl: '/uploads/pending-runner-id.jpg',
      verificationStatus: 'PENDING',
      isOnline: false,
    });
  }

  const tokens = await issueTokenPair(user);
  const safeUser = await populateUserQuery(User.findById(user._id));
  const runnerProfile =
    normalizedRole === 'RUNNER' ? await CampusRunner.findOne({ userId: user._id }) : null;

  return { user: safeUser, runnerProfile, ...tokens };
};

export const loginUser = async ({ email, password }) => {
  if (!email || !password) {
    throw new ApiError(400, 'Email and password are required');
  }

  const user = await User.findOne({ email: email.toLowerCase().trim() }).select('+passwordHash');
  if (!user || !(await user.comparePassword(password))) {
    throw new ApiError(401, 'Invalid email or password');
  }
  if (!user.isActive) {
    throw new ApiError(403, 'Account is deactivated');
  }

  const tokens = await issueTokenPair(user);
  const safeUser = await populateUserQuery(User.findById(user._id));
  const runnerProfile =
    user.role === 'RUNNER' ? await CampusRunner.findOne({ userId: user._id }) : null;

  return { user: safeUser, runnerProfile, ...tokens };
};

export const rotateRefreshToken = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) {
    throw new ApiError(401, 'Refresh token missing');
  }

  let decoded;
  try {
    decoded = verifyRefreshToken(incomingRefreshToken);
  } catch {
    throw new ApiError(401, 'Invalid or expired refresh token');
  }

  const user = await User.findById(decoded.sub).select('+refreshTokenHash');
  if (!user || !user.isActive || !user.refreshTokenHash) {
    throw new ApiError(401, 'Session revoked or expired');
  }

  const incomingHash = hashToken(incomingRefreshToken);
  if (incomingHash !== user.refreshTokenHash) {
    // Token reuse detected — revoke active session
    await User.findByIdAndUpdate(user._id, { $set: { refreshTokenHash: null } });
    throw new ApiError(401, 'Refresh token reuse detected; please log in again');
  }

  const tokens = await issueTokenPair(user);
  const safeUser = await populateUserQuery(User.findById(user._id));
  const runnerProfile =
    user.role === 'RUNNER' ? await CampusRunner.findOne({ userId: user._id }) : null;

  return { user: safeUser, runnerProfile, ...tokens };
};

export const logoutUser = async (incomingRefreshToken) => {
  if (!incomingRefreshToken) return;
  try {
    const decoded = verifyRefreshToken(incomingRefreshToken);
    await User.findByIdAndUpdate(decoded.sub, { $set: { refreshTokenHash: null } });
  } catch {
    // Ignore expired/invalid token on logout
  }
};

export const submitCollegeVerification = async (user, file) => {
  if (!file) {
    throw new ApiError(400, 'Please upload a valid college ID image or PDF');
  }

  const uploaded = await uploadToStorage(file, 'swiggy-campus-connect/student-verifications');

  await EvidenceFile.create({
    uploadedBy: user._id,
    entityType: 'RUNNER_ID',
    entityId: user._id,
    fileUrl: uploaded.url,
    publicId: uploaded.publicId,
    storageProvider: uploaded.storageProvider,
    mimeType: uploaded.mimeType,
  });

  const updatedUser = await populateUserQuery(
    User.findByIdAndUpdate(
      user._id,
      {
        $set: {
          collegeIdDocumentUrl: uploaded.url,
          collegeVerificationStatus: 'PENDING',
          verificationNote: '',
        },
      },
      { new: true }
    )
  );

  return updatedUser;
};

export const updateProfile = async (
  user,
  { name, phone, collegeId, hostelId, roomNumber, currentPassword, newPassword }
) => {
  const freshUser = await User.findById(user._id).select('+passwordHash');
  if (!freshUser) throw new ApiError(404, 'User not found');

  if (name) freshUser.name = name.trim();
  if (phone !== undefined) freshUser.phone = phone.trim();
  if (roomNumber !== undefined) freshUser.roomNumber = roomNumber.trim();

  if (collegeId && hostelId) {
    const hostel = await Hostel.findOne({ _id: hostelId, collegeId });
    if (!hostel) throw new ApiError(400, 'Selected hostel does not belong to the chosen college');
    freshUser.collegeId = collegeId;
    freshUser.hostelId = hostelId;
  }

  if (newPassword) {
    if (!currentPassword || !(await freshUser.comparePassword(currentPassword))) {
      throw new ApiError(400, 'Current password is incorrect');
    }
    if (newPassword.length < 6) {
      throw new ApiError(400, 'New password must be at least 6 characters');
    }
    freshUser.passwordHash = newPassword;
  }

  await freshUser.save();
  return populateUserQuery(User.findById(freshUser._id));
};
