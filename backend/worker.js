const { Worker } = require('bullmq');
const redis = require('./config/redis');
const Job = require('./models/Job');
const ImportLog = require('./models/ImportLog');
const connectDB = require('./config/mongodb');
const crypto = require('crypto');
require('dotenv').config();

connectDB().catch(console.error);

const CONCURRENCY = parseInt(process.env.WORKER_CONCURRENCY || '5');

const worker = new Worker(
  'job-import',
  async (job) => {
    const { importLogId, jobs, source, fileName } = job.data;
    
    let newCount = 0;
    let updatedCount = 0;
    let failedCount = 0;
    const failedReasons = [];

    console.log(`Processing ${jobs.length} jobs from ${fileName}`);

    const processJobBatch = async (jobsBatch) => {
      const promises = jobsBatch.map(async (jobData) => {
        try {
          const jobHash = crypto
            .createHash('sha256')
            .update(JSON.stringify(jobData))
            .digest('hex');

          const existingJob = await Job.findOne({ 
            link: jobData.link,
            source: source
          });

          if (existingJob) {
            if (existingJob.importHash !== jobHash) {
              await Job.updateOne(
                { _id: existingJob._id },
                {
                  title: jobData.title,
                  description: jobData.description,
                  publishedDate: jobData.publishedDate ? new Date(jobData.publishedDate) : existingJob.publishedDate,
                  company: jobData.company || existingJob.company,
                  location: jobData.location || existingJob.location,
                  salary: jobData.salary || existingJob.salary,
                  category: jobData.category || existingJob.category,
                  jobType: jobData.jobType || existingJob.jobType,
                  searchRegion: jobData.searchRegion || existingJob.searchRegion,
                  lastImported: new Date(),
                  importHash: jobHash
                }
              );
              updatedCount++;
            }
          } else {
            await Job.create({
              title: jobData.title,
              description: jobData.description,
              link: jobData.link,
              publishedDate: jobData.publishedDate ? new Date(jobData.publishedDate) : new Date(),
              source: source,
              company: jobData.company || '',
              location: jobData.location || '',
              salary: jobData.salary || '',
              category: jobData.category || '',
              jobType: jobData.jobType || '',
              searchRegion: jobData.searchRegion || '',
              lastImported: new Date(),
              importHash: jobHash
            });
            newCount++;
          }
        } catch (error) {
          failedCount++;
          failedReasons.push({
            jobTitle: jobData.title || 'Unknown',
            reason: error.message,
            timestamp: new Date()
          });
          console.error(`Failed to process job: ${jobData.title}`, error.message);
        }
      });

      await Promise.all(promises);
    };

    const batchSize = CONCURRENCY;
    for (let i = 0; i < jobs.length; i += batchSize) {
      const batch = jobs.slice(i, i + batchSize);
      await processJobBatch(batch);
    }

    const importStartTime = await ImportLog.findById(importLogId).select('startedAt');
    const duration = Date.now() - (importStartTime?.startedAt?.getTime() || Date.now());
    
    await ImportLog.updateOne(
      { _id: importLogId },
      {
        $set: {
          totalImported: newCount + updatedCount,
          newJobs: newCount,
          updatedJobs: updatedCount,
          failedJobs: failedCount,
          failedReasons: failedReasons,
          completedAt: new Date(),
          status: 'completed',
          duration: duration
        }
      }
    );

    console.log(`✅ Import completed: ${newCount} new, ${updatedCount} updated, ${failedCount} failed`);

    return {
      newCount,
      updatedCount,
      failedCount
    };
  },
  {
    connection: redis,
    concurrency: CONCURRENCY,
    limiter: {
      max: 1000,
      duration: 60000
    }
  }
);

worker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed successfully`);
});

worker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
  
  if (job && job.data && job.data.importLogId) {
    ImportLog.updateOne(
      { _id: job.data.importLogId },
      {
        status: 'failed',
        error: err.message,
        completedAt: new Date()
      }
    ).catch(console.error);
  }
});

worker.on('error', (err) => {
  console.error('Worker error:', err);
});

console.log(`🚀 Worker started with concurrency: ${CONCURRENCY}`);
console.log('Press CTRL+C to stop the worker');
