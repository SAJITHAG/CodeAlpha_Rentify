// seed.js — Run with: node seed.js
// Populates MongoDB with sample products and an admin account

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Product = require('./models/Product');

const products = [
  {
    name: 'MacBook Pro 14"',
    category: 'Laptops',
    description: 'Apple M2 Pro chip, 16GB RAM, 512GB SSD. Perfect for development, design, and creative work.',
    rentPerDay: 800,
    securityDeposit: 15000,
    quantity: 3,
    availableQuantity: 3,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=600',
  },
  {
    name: 'Dell XPS 15',
    category: 'Laptops',
    description: 'Intel i7, 16GB RAM, NVIDIA RTX 3050. Great for heavy multitasking and coding.',
    rentPerDay: 600,
    securityDeposit: 10000,
    quantity: 2,
    availableQuantity: 2,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600',
  },
  {
    name: 'Canon EOS 90D DSLR',
    category: 'Cameras',
    description: '32.5MP APS-C sensor, 4K video, dual pixel autofocus. Ideal for events and portraits.',
    rentPerDay: 500,
    securityDeposit: 20000,
    quantity: 4,
    availableQuantity: 4,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=600',
  },
  {
    name: 'Sony Alpha A7 III',
    category: 'Cameras',
    description: 'Full-frame mirrorless camera, 24.2MP, exceptional low-light performance.',
    rentPerDay: 700,
    securityDeposit: 25000,
    quantity: 2,
    availableQuantity: 2,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?w=600',
  },
  {
    name: 'PlayStation 5',
    category: 'Gaming',
    description: 'Sony PS5 with DualSense controller. Includes 2 games of your choice.',
    rentPerDay: 300,
    securityDeposit: 8000,
    quantity: 5,
    availableQuantity: 5,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1607853202273-797f1c22a38e?w=600',
  },
  {
    name: 'Xbox Series X',
    category: 'Gaming',
    description: 'Microsoft Xbox Series X, 1TB SSD, 4K gaming at 120fps.',
    rentPerDay: 280,
    securityDeposit: 7000,
    quantity: 3,
    availableQuantity: 3,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1621259182978-fbf93132d53d?w=600',
  },
  {
    name: 'Yamaha Acoustic Guitar',
    category: 'Instruments',
    description: 'Yamaha F280 full-size acoustic guitar. Great for beginners and intermediate players.',
    rentPerDay: 150,
    securityDeposit: 3000,
    quantity: 4,
    availableQuantity: 4,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1510915361894-db8b60106cb1?w=600',
  },
  {
    name: 'Roland Electronic Drum Kit',
    category: 'Instruments',
    description: 'Roland TD-07DMK, 8-piece electronic drum set with mesh pads. Silent practice friendly.',
    rentPerDay: 400,
    securityDeposit: 10000,
    quantity: 1,
    availableQuantity: 1,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1519892300165-cb5542fb47c7?w=600',
  },
  {
    name: 'Designer Party Lehenga',
    category: 'Fashion',
    description: 'Elegant embroidered lehenga choli set. Available in sizes S, M, L. Perfect for weddings.',
    rentPerDay: 500,
    securityDeposit: 5000,
    quantity: 3,
    availableQuantity: 3,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=600',
  },
  {
    name: 'DeWalt Power Drill Set',
    category: 'Tools',
    description: 'DeWalt 20V MAX cordless drill/driver combo kit with 2 batteries and carrying case.',
    rentPerDay: 200,
    securityDeposit: 3000,
    quantity: 5,
    availableQuantity: 5,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1572981779307-38b8cabb2407?w=600',
  },
  {
    name: 'UPSC Book Bundle (50 Books)',
    category: 'Books',
    description: 'Complete UPSC preparation bundle including NCERT, Laxmikanth, and standard references.',
    rentPerDay: 50,
    securityDeposit: 2000,
    quantity: 10,
    availableQuantity: 10,
    condition: 'Good',
    image: 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=600',
  },
  {
    name: 'Hero Lectro C6E Electric Cycle',
    category: 'Bicycles',
    description: 'Electric bicycle with 25km/h top speed, 70km range per charge, perfect for city commuting.',
    rentPerDay: 350,
    securityDeposit: 5000,
    quantity: 4,
    availableQuantity: 4,
    condition: 'Like New',
    image: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600',
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ Connected to MongoDB');

    // Clear existing data
    await User.deleteMany({});
    await Product.deleteMany({});
    console.log('🗑️  Cleared existing data');

    // Create admin user
    const admin = await User.create({
      name: 'Admin',
      email: 'admin@rentify.com',
      password: 'admin123',
      phone: '9999999999',
      role: 'admin',
    });
    console.log(`👤 Admin created: ${admin.email} / password: admin123`);

    // Create test user
    const user = await User.create({
      name: 'Test User',
      email: 'user@rentify.com',
      password: 'user123',
      phone: '8888888888',
    });
    console.log(`👤 Test user created: ${user.email} / password: user123`);

    // Insert products
    await Product.insertMany(products);
    console.log(`📦 Inserted ${products.length} products`);

    console.log('\n🚀 Database seeded successfully!');
    console.log('-------------------------------');
    console.log('Admin  → admin@rentify.com / admin123');
    console.log('User   → user@rentify.com  / user123');
    console.log('-------------------------------');
    process.exit(0);
  } catch (err) {
    console.error('❌ Seed error:', err.message);
    process.exit(1);
  }
};

seed();