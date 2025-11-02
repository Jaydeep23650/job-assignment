module.exports = {
  mongodb: {
    uri: 'mongodb+srv://jaydeepjnvmzp2002_db_user:MySecure%40123@cluster0.lymhals.mongodb.net/mydatabase?retryWrites=true&w=majority'
  },
  redis: {
    host: process.env.REDIS_HOST || '127.0.0.1',
    port: process.env.REDIS_PORT || 6379,
    password: process.env.REDIS_PASSWORD || ''
  },
  worker: {
    concurrency: parseInt(process.env.WORKER_CONCURRENCY || '5')
  },
  cron: {
    jobImportSchedule: '0 * * * *'
  }
};

