const axios = require('axios');
const Parser = require('rss-parser');
const { jobImportQueue } = require('../config/queue');
const ImportLog = require('../models/ImportLog');

const parser = new Parser();

const SOURCES = [
  {
    name: 'Jobicy',
    url: 'https://jobicy.com/?feed=job_feed',
    fetchFunction: fetchJobicyFeed
  },
  {
    name: 'HigherEdJobs',
    url: 'https://www.higheredjobs.com/rss/articleFeed.cfm',
    fetchFunction: fetchHigherEdJobsFeed
  }
];

async function fetchJobicyFeed(url) {
  try {
    const feed = await parser.parseURL(url);
    return feed.items.map(item => ({
      title: item.title || 'No Title',
      description: item.contentSnippet || item.content || item.description || '',
      link: item.link || '',
      publishedDate: item.pubDate || '',
      source: 'Jobicy'
    }));
  } catch (error) {
    console.error('Error fetching Jobicy feed:', error.message);
    return [];
  }
}

async function fetchHigherEdJobsFeed(url) {
  try {
    const feed = await parser.parseURL(url);
    return feed.items.map(item => ({
      title: item.title || 'No Title',
      description: item.contentSnippet || item.content || item.description || '',
      link: item.link || '',
      publishedDate: item.pubDate || '',
      source: 'HigherEdJobs'
    }));
  } catch (error) {
    console.error('Error fetching HigherEdJobs feed:', error.message);
    return [];
  }
}

async function importJobsFromSource(source) {
  const { name, url, fetchFunction } = source;
  const importLog = new ImportLog({
    fileName: url,
    status: 'in_progress',
    startedAt: new Date()
  });

  try {
    await importLog.save();

    const jobs = await fetchFunction(url);
    console.log(`Fetched ${jobs.length} jobs from ${name}`);

    importLog.totalFetched = jobs.length;

    if (jobImportQueue) {
      await jobImportQueue.add('import-jobs', {
        importLogId: importLog._id,
        jobs: jobs,
        source: name,
        fileName: url
      });
      console.log(`Added ${jobs.length} jobs to queue from ${name}`);
    } else {
      console.error('Job queue is not available. Redis may not be running.');
      importLog.status = 'failed';
      importLog.error = 'Redis queue system unavailable';
      importLog.completedAt = new Date();
      importLog.duration = Date.now() - importLog.startedAt.getTime();
      await importLog.save();
    }

  } catch (error) {
    console.error(`Error importing jobs from ${name}:`, error);
    importLog.status = 'failed';
    importLog.error = error.message;
    importLog.completedAt = new Date();
    importLog.duration = Date.now() - importLog.startedAt.getTime();
    await importLog.save();
  }
}

async function importAllJobs() {
  console.log('Starting import of all job sources...');
  
  for (const source of SOURCES) {
    await importJobsFromSource(source);
  }
  
  console.log('All job sources import initiated');
}

module.exports = {
  importAllJobs,
  importJobsFromSource,
  SOURCES
};
