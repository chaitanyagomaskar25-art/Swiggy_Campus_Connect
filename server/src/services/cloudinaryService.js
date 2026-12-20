import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';
import env from '../config/env.js';

let configured = false;

export const isCloudinaryConfigured = () =>
  Boolean(env.cloudinary.cloudName && env.cloudinary.apiKey && env.cloudinary.apiSecret);

const ensureConfigured = () => {
  if (!configured && isCloudinaryConfigured()) {
    cloudinary.config({
      cloud_name: env.cloudinary.cloudName,
      api_key: env.cloudinary.apiKey,
      api_secret: env.cloudinary.apiSecret,
      secure: true,
    });
    configured = true;
  }
};

export const uploadToStorage = async (file, folder = 'swiggy-campus-connect/verifications') => {
  if (!file) return null;

  if (!isCloudinaryConfigured()) {
    return {
      url: `/uploads/${file.filename}`,
      publicId: null,
      storageProvider: 'LOCAL',
      mimeType: file.mimetype,
    };
  }

  ensureConfigured();
  const result = await cloudinary.uploader.upload(file.path, {
    folder,
    resource_type: 'auto',
  });

  if (file.path && fs.existsSync(file.path)) {
    fs.unlinkSync(file.path);
  }

  return {
    url: result.secure_url,
    publicId: result.public_id,
    storageProvider: 'CLOUDINARY',
    mimeType: file.mimetype,
  };
};
