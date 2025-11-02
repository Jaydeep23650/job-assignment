const cron = require('node-cron');
const { importAllJobs } = require('./services/jobImporter');
const connectDB = require('./config/mongodb');

connectDB().catch(console.error);

const scheduleJobImports = () => {
  console.log('📅 Scheduling hourly job imports...');

  cron.schedule('0 * * * *', async () => {
    console.log('\n🔄 Starting scheduled job import at', new Date().toISOString());
    try {
      await importAllJobs();
      console.log('✅ Scheduled import completed successfully\n');
    } catch (error) {
      console.error('❌ Scheduled import failed:', error.message);
    }
  });

  console.log('✅ Cron job scheduled: Hourly job imports');
};

module.exports = { scheduleJobImports };

if (require.main === module) {
  console.log('🚀 Starting job import cron scheduler...');
  scheduleJobImports();
}

