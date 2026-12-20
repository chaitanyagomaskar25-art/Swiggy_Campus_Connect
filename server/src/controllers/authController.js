import asyncHandler from '../utils/asyncHandler.js';
import { clearRefreshCookie, setRefreshCookie } from '../utils/token.js';
import * as authService from '../services/authService.js';

export const register = asyncHandler(async (req, res) => {
  const { user, runnerProfile, accessToken, refreshToken } = await authService.registerUser(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(201).json({
    success: true,
    data: { user, runnerProfile, accessToken },
  });
});

export const login = asyncHandler(async (req, res) => {
  const { user, runnerProfile, accessToken, refreshToken } = await authService.loginUser(req.body);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({
    success: true,
    data: { user, runnerProfile, accessToken },
  });
});

export const refresh = asyncHandler(async (req, res) => {
  const incoming = req.cookies?.scc_refresh_token;
  const { user, runnerProfile, accessToken, refreshToken } =
    await authService.rotateRefreshToken(incoming);
  setRefreshCookie(res, refreshToken);
  res.status(200).json({
    success: true,
    data: { user, runnerProfile, accessToken },
  });
});

export const logout = asyncHandler(async (req, res) => {
  await authService.logoutUser(req.cookies?.scc_refresh_token);
  clearRefreshCookie(res);
  res.status(200).json({
    success: true,
    data: { message: 'Logged out successfully' },
  });
});

export const getMe = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      user: req.user,
      runnerProfile: req.runnerProfile || null,
    },
  });
});

export const updateMe = asyncHandler(async (req, res) => {
  const user = await authService.updateProfile(req.user, req.body);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const uploadVerificationDocument = asyncHandler(async (req, res) => {
  const user = await authService.submitCollegeVerification(req.user, req.file);
  res.status(200).json({
    success: true,
    data: { user },
  });
});

export const verifiedStudentCheck = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'Verified student access granted',
      userId: req.user._id,
    },
  });
});

export const verifiedRunnerCheck = asyncHandler(async (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      message: 'Verified runner access granted',
      runnerId: req.runnerProfile._id,
    },
  });
});
