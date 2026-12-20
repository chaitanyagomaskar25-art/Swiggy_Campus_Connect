import mongoose from 'mongoose';
import asyncHandler from '../utils/asyncHandler.js';

export const getHealth = asyncHandler(async (_req, res) => {
  const dbStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  res.status(200).json({
    success: true,
    data: {
      service: 'swiggy-campus-connect-server',
      status: 'ok',
      timestamp: new Date().toISOString(),
      uptimeSeconds: Math.round(process.uptime()),
      database: dbStateMap[mongoose.connection.readyState] || 'unknown',
    },
  });
});
