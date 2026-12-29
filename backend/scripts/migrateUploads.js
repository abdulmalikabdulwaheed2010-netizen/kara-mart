require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');
const cloudinary = require('../config/cloudinary');
const Product = require('../models/Product');

const migrateUploads = async () => {
  const cloudinaryConfigured =
    process.env.CLOUDINARY_URL ||
    (
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
    );

  if (!cloudinaryConfigured) {
    throw new Error('Cloudinary environment variables are required');
  }

  await mongoose.connect(process.env.MONGO_URI);

  const products = await Product.find({
    image: /^\/uploads\//
  });

  for (const product of products) {
    const filename = path.basename(product.image);
    const localPath = path.join(__dirname, '..', 'uploads', filename);

    if (!fs.existsSync(localPath)) {
      console.warn(`Missing local upload: ${filename}`);
      continue;
    }

    const result = await cloudinary.uploader.upload(localPath, {
      folder: 'kara-mart/products',
      resource_type: 'image'
    });

    product.image = result.secure_url;
    await product.save();
    console.log(`Migrated ${product.name}: ${filename}`);
  }

  await mongoose.disconnect();
};

migrateUploads().catch(async (error) => {
  console.error(error.message);
  await mongoose.disconnect();
  process.exit(1);
});
