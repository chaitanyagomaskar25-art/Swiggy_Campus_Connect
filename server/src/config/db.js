import dns from 'node:dns';
import mongoose from 'mongoose';
import env from './env.js';

const connectOptions = {
  serverSelectionTimeoutMS: 10000,
};

export const connectDB = async () => {
  try {
    const conn = await mongoose.connect(env.mongoUri, connectOptions);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    return conn;
  } catch (err) {
    const isSrvDnsError =
      env.mongoUri.startsWith('mongodb+srv://') &&
      (err.code === 'ECONNREFUSED' || err.code === 'ENOTFOUND' || err.syscall === 'querySrv');

    if (isSrvDnsError) {
      console.warn(
        `DNS SRV lookup failed (${err.code}). Retrying MongoDB Atlas connection with public DNS (8.8.8.8, 1.1.1.1)...`
      );
      dns.setServers(['8.8.8.8', '1.1.1.1']);
      const conn = await mongoose.connect(env.mongoUri, connectOptions);
      console.log(`MongoDB connected: ${conn.connection.host}`);
      return conn;
    }

    throw err;
  }
};
