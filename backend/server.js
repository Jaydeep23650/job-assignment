const express = require('express');
const cors = require('cors');
const axios = require('axios');
const Parser = require('rss-parser');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

const connectDB = require('./config/mongodb');
const mongoose = require('mongoose');
connectDB().catch(console.error);

const Job = require('./models/Job');
const ImportLog = require('./models/ImportLog');

const isMongoConnected = () => {
  const state = mongoose.connection.readyState;
  return state === 1;
};

const { importAllJobs, importJobsFromSource } = require('./services/jobImporter');

app.use(cors());
app.use(express.json());

const parser = new Parser();

async function fetchRSSFeed(url) {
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
    console.error('Error fetching RSS feed:', error.message);
    return [];
  }
}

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

app.get('/api/jobs', async (req, res) => {
  try {
    const { category, jobType, searchRegion } = req.query;
    
    let jobicyUrl = 'https://jobicy.com/?feed=job_feed';
    
    if (category) {
      jobicyUrl += `&job_categories=${category}`;
    }
    if (jobType) {
      jobicyUrl += `&job_types=${jobType}`;
    }
    if (searchRegion) {
      jobicyUrl += `&search_region=${searchRegion}`;
    }

    const [jobicyJobs, higherEdJobs] = await Promise.all([
      fetchJobicyFeed(jobicyUrl),
      fetchRSSFeed('https://www.higheredjobs.com/rss/articleFeed.cfm')
    ]);

    let allJobs = [];
    if (Array.isArray(jobicyJobs)) {
      allJobs = allJobs.concat(jobicyJobs);
    }

    allJobs = allJobs.concat(higherEdJobs);

    res.json({
      success: true,
      count: allJobs.length,
      jobs: allJobs
    });
  } catch (error) {
    console.error('Error fetching jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/:category', async (req, res) => {
  try {
    const { category } = req.params;
    const url = `https://jobicy.com/?feed=job_feed&job_categories=${category}`;
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category,
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching jobs by category:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch jobs by category',
      message: error.message
    });
  }
});
app.get('/api/jobs/category/smm/full-time', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=smm&job_types=full-time';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'smm',
      jobType: 'full-time',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching SMM jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch SMM jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/seller/full-time/france', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=seller&job_types=full-time&search_region=france';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'seller',
      jobType: 'full-time',
      region: 'france',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching seller jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch seller jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/design-multimedia', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=design-multimedia';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'design-multimedia',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching design-multimedia jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch design-multimedia jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/data-science', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=data-science';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'data-science',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching data-science jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch data-science jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/copywriting', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=copywriting';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'copywriting',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching copywriting jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch copywriting jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/business', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=business';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'business',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching business jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch business jobs',
      message: error.message
    });
  }
});

app.get('/api/jobs/category/management', async (req, res) => {
  try {
    const url = 'https://jobicy.com/?feed=job_feed&job_categories=management';
    const jobs = await fetchJobicyFeed(url);
    
    res.json({
      success: true,
      category: 'management',
      count: Array.isArray(jobs) ? jobs.length : 0,
      jobs: Array.isArray(jobs) ? jobs : []
    });
  } catch (error) {
    console.error('Error fetching management jobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch management jobs',
      message: error.message
    });
  }
});
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});
app.get('/api/import-history', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected',
        message: 'Please check MongoDB connection. See MONGODB_FIX.md for troubleshooting.'
      });
    }

    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const queryPromise = Promise.race([
      ImportLog.find()
        .sort({ startedAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Query timeout')), 5000)
      )
    ]);

    const countPromise = Promise.race([
      ImportLog.countDocuments(),
      new Promise((_, reject) => 
        setTimeout(() => reject(new Error('Count timeout')), 5000)
      )
    ]);

    const [logs, total] = await Promise.all([queryPromise, countPromise]);

    res.json({
      success: true,
      logs,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching import history:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch import history',
      message: error.message
    });
  }
});

app.get('/api/import-history/:id', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected',
        message: 'Please check MongoDB connection.'
      });
    }

    const log = await ImportLog.findById(req.params.id);
    
    if (!log) {
      return res.status(404).json({
        success: false,
        error: 'Import log not found'
      });
    }

    res.json({
      success: true,
      log
    });
  } catch (error) {
    console.error('Error fetching import log:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch import log',
      message: error.message
    });
  }
});

app.post('/api/import/trigger', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected',
        message: 'Please connect MongoDB before triggering imports. See MONGODB_FIX.md'
      });
    }
    
    console.log('Manual import triggered');
    await importAllJobs();
    
    res.json({
      success: true,
      message: 'Import process started'
    });
  } catch (error) {
    console.error('Error triggering import:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to trigger import',
      message: error.message
    });
  }
});

app.get('/api/import/stats', async (req, res) => {
  try {
    if (!isMongoConnected()) {
      return res.status(503).json({
        success: false,
        error: 'MongoDB not connected',
        message: 'Please check MongoDB connection.'
      });
    }

    const totalJobs = await Job.countDocuments();
    const totalImports = await ImportLog.countDocuments();
    
    const recentImports = await ImportLog.find()
      .sort({ startedAt: -1 })
      .limit(10)
      .select('newJobs updatedJobs failedJobs totalImported startedAt completedAt')
      .lean();

    const stats = {
      totalJobs,
      totalImports,
      recentImports,
      recentNewJobs: 0,
      recentUpdatedJobs: 0,
      recentFailedJobs: 0
    };

    if (recentImports.length > 0) {
      stats.recentNewJobs = recentImports.reduce((sum, log) => sum + (log.newJobs || 0), 0);
      stats.recentUpdatedJobs = recentImports.reduce((sum, log) => sum + (log.updatedJobs || 0), 0);
      stats.recentFailedJobs = recentImports.reduce((sum, log) => sum + (log.failedJobs || 0), 0);
    }

    res.json({
      success: true,
      stats
    });
  } catch (error) {
    console.error('Error fetching import stats:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch import stats',
      message: error.message
    });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health`);
});

