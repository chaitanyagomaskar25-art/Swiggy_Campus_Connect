import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import env from '../config/env.js';

export const signAccessToken = (user) =>
  jwt.sign(
    { sub: user._id.toString(), role: user.role },
    env.jwtAccessSecret,
    { expiresIn: env.accessTokenExpiresIn }
  );

export const signRefreshToken = (user) =>
  jwt.sign(
    {
      sub: user._id.toString(),
      jti: crypto.randomBytes(16).toString('hex'),
    },
    env.jwtRefreshSecret,
    { expiresIn: env.refreshTokenExpiresIn }
  );

export const verifyAccessToken = (token) => jwt.verify(token, env.jwtAccessSecret);

export const verifyRefreshToken = (token) => jwt.verify(token, env.jwtRefreshSecret);

export const hashToken = (token) =>
  crypto.createHash('sha256').update(token).digest('hex');

export const setRefreshCookie = (res, refreshToken) => {
  const isProd = env.nodeEnv === 'production';
  res.cookie('scc_refresh_token', refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    maxAge: env.refreshCookieMaxAgeMs,
    path: '/api/auth',
  });
};

export const clearRefreshCookie = (res) => {
  const isProd = env.nodeEnv === 'production';
  res.clearCookie('scc_refresh_token', {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'none' : 'lax',
    path: '/api/auth',
  });
};
