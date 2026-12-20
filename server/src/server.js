import http from 'http';
import mongoose from 'mongoose';
import app from './app.js';
import env from './config/env.js';
import { connectDB } from './config/db.js';
import { initSocket } from './services/socketService.js';
import { startSlaMonitorJob, stopSlaMonitorJob } from './services/delayShieldService.js';

const startServer = async () => {
  await connectDB();

  const httpServer = http.createServer(app);
  const io = initSocket(httpServer);
  startSlaMonitorJob();

  httpServer.listen(env.port, () => {
    console.log(`Server running in ${env.nodeEnv} mode on port ${env.port}`);
  });

  const gracefulShutdown = async (signal) => {
    console.log(`${signal} received. Starting graceful shutdown...`);
    stopSlaMonitorJob();
    io.close();
    httpServer.close(async () => {
      await mongoose.disconnect();
      console.log('MongoDB disconnected. Shutdown complete.');
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  };

  process.on('SIGINT', () => gracefulShutdown('SIGINT'));
  process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
};

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
