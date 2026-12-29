require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/User');
const Product = require('./models/Product');

const samples = [
  ['Wireless Bluetooth Headphones','Comfortable wireless headphones with clear sound.','Electronics',38500,'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=700',24],
  ['Smart Watch Series','Everyday smart watch with activity and notification features.','Electronics',52000,'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=700',18],
  ['Running Sneakers','Lightweight everyday sneakers for walking and running.','Fashion',42000,'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=700',30],
  ['Leather Backpack','Practical backpack for school, work and travel.','Accessories',29500,'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=700',15],
  ['Classic Sunglasses','Classic frame sunglasses for everyday wear.','Accessories',18000,'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=700',40],
  ['Coffee Maker','Compact coffee maker for your kitchen.','Home',67500,'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=700',9],
  ['Modern Desk Lamp','Minimal desk lamp for your study or workspace.','Home',24000,'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=700',12],
  ['Everyday T-Shirt','Soft cotton everyday T-shirt.','Fashion',12500,'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=700',50]
];

async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  await User.updateOne({ email: 'admin@karamart.com' }, {
    $set: { name: 'Kara Mart Admin', email: 'admin@karamart.com', password: await bcrypt.hash('Admin12345!', 12), role: 'admin' }
  }, { upsert: true });
  if (await Product.countDocuments() === 0) {
    await Product.insertMany(samples.map(([name,description,category,price,image,stock]) => ({ name,description,category,price,image,stock })));
  }
  console.log('Seed complete. Admin: admin@karamart.com / Admin12345!');
  await mongoose.disconnect();
}
seed().catch(err => { console.error(err); process.exit(1); });
