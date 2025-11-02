const Redis = require('ioredis');

const redisConfig = {
  host: process.env.REDIS_HOST || '127.0.0.1',
  port: process.env.REDIS_PORT || 6379,
  password: process.env.REDIS_PASSWORD || '',
  retryStrategy: (times) => {
    if (times > 10) {
      return null;
    }
    const delay = Math.min(times * 50, 2000);
    return delay;
  },
  maxRetriesPerRequest: null,
  enableOfflineQueue: false,
  lazyConnect: false,
  showFriendlyErrorStack: false,
};

const redis = new Redis(redisConfig);

let connectionAttempted = false;
let connectionErrorShown = false;

redis.on('connect', () => {
  console.log('✅ Redis connected successfully');
  connectionErrorShown = false;
});

redis.on('error', (err) => {
  if (!connectionErrorShown && err.code !== 'ECONNREFUSED') {
    console.error('❌ Redis connection error:', err.message);
    connectionErrorShown = true;
  } else if (!connectionErrorShown && err.code === 'ECONNREFUSED') {
    console.log('⚠️  Redis not running - Queue features will be disabled');
    console.log('💡 Install Redis to enable background job processing');
    console.log('   See: INSTALL_REDIS.md or run: docker run -d -p 6379:6379 redis:latest');
    connectionErrorShown = true;
  }
});

redis.on('close', () => {
  if (!connectionAttempted) {
    connectionAttempted = true;
  }
});

redis.on('reconnecting', () => {
});

module.exports = redis;

