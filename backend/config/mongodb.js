const mongoose = require('mongoose');
require('dotenv').config();

const MONGODB_URI = process.env.MONGODB_URI;

const connectDB = async () => {
  try {
    if (!MONGODB_URI) {
      console.error('❌ MONGODB_URI not set in environment variables');
      return;
    }
    
    await mongoose.connect(MONGODB_URI, {
      serverSelectionTimeoutMS: 5000,
      bufferCommands: false,
      maxPoolSize: 10
    });
    console.log('✅ MongoDB connected successfully');
  } catch (error) {
    console.error('❌ MongoDB connection error:', error.message);
    if (error.code === 8000) {
      console.log('🔐 Authentication failed. Please check:');
      console.log('   1. Username and password are correct in MongoDB Atlas');
      console.log('   2. Database user has proper permissions');
      console.log('   3. IP whitelist includes your current IP');
      console.log('   4. Connection string is properly URL-encoded');
    }
    console.log('⚠️  App will continue without MongoDB. Fix connection to enable full features.');
  }
};

mongoose.connection.on('disconnected', () => {
  console.log('⚠️  MongoDB disconnected');
});

mongoose.connection.on('error', (err) => {
  console.error('❌ MongoDB error:', err);
});

module.exports = connectDB;

