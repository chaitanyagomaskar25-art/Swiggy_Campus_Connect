import dotenv from 'dotenv';

dotenv.config();

const nodeEnv = process.env.NODE_ENV || 'development';

if (nodeEnv === 'production') {
  if (!process.env.JWT_SECRET || !process.env.MONGO_URI) {
    throw new Error('Missing required production environment variables: JWT_SECRET and MONGO_URI');
  }
}

const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');

const rawClientUrls = process.env.CLIENT_URL || 'http://localhost:5173';
const configuredClientUrls = rawClientUrls
  .split(',')
  .map(normalizeOrigin)
  .filter(Boolean);

const defaultAllowedOrigins = [
  'http://localhost:5173',
  'https://swiggy-campus-connect.vercel.app',
];

const clientUrls = Array.from(new Set([...configuredClientUrls, ...defaultAllowedOrigins]));

const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv,
  mongoUri: process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/swiggy_campus_connect',
  jwtAccessSecret: process.env.JWT_SECRET || 'dev_access_secret_change_in_production',
  jwtRefreshSecret:
    process.env.JWT_REFRESH_SECRET ||
    `${process.env.JWT_SECRET || 'dev_access_secret'}_refresh`,
  accessTokenExpiresIn: '15m',
  refreshTokenExpiresIn: '7d',
  refreshCookieMaxAgeMs: 7 * 24 * 60 * 60 * 1000,
  clientUrls,
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID || '',
    keySecret: process.env.RAZORPAY_KEY_SECRET || '',
  },
};

export default env;
