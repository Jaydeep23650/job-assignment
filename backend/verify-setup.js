require('dotenv').config();
const redis = require('./config/redis');
const connectDB = require('./config/mongodb');

console.log('🔍 Verifying setup...\n');

console.log('Testing Redis connection...');
redis.ping()
  .then(() => {
    console.log('✅ Redis connected successfully\n');
  })
  .catch((err) => {
    console.error('❌ Redis connection failed:', err.message);
    console.log('Please install and start Redis. See REDIS_SETUP.md\n');
  });

console.log('Testing MongoDB connection...');
connectDB()
  .then(() => {
    console.log('✅ MongoDB connected successfully\n');
    process.exit(0);
  })
  .catch((err) => {
    console.error('❌ MongoDB connection failed:', err.message);
    process.exit(1);
  });

