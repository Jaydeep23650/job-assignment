const { Queue } = require('bullmq');
const redis = require('./redis');

let jobImportQueue;

try {
  jobImportQueue = new Queue('job-import', {
    connection: redis,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 86400,
        count: 100
      },
      removeOnFail: {
        age: 259200,
      },
    },
  });

  jobImportQueue.on('error', (error) => {
  });
} catch (error) {
  console.log('⚠️  Queue system unavailable - Redis required');
  jobImportQueue = null;
}

module.exports = {
  jobImportQueue
};

