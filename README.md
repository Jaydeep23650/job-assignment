# Artha Job Board - Full Stack MERN Application

A modern, scalable job board application that aggregates job listings from multiple RSS feeds, processes them using Redis queues and worker processes, and stores them in MongoDB with comprehensive import history tracking.

## Features

### Core Features
- 🎯 **Multi-Source Job Aggregation**: Fetches jobs from Jobicy API and HigherEdJobs RSS feed
- 🔍 **Advanced Search**: Search jobs by title and description
- 📂 **Category Filtering**: Browse jobs by 8+ categories (SMM, Design, Data Science, etc.)
- 🎨 **Modern UI**: Beautiful, responsive design with Tailwind CSS
- ⚡ **Real-time Updates**: Live job listings from multiple sources
- 📱 **Mobile Responsive**: Optimized for all devices

### Advanced Features
- 🗄️ **MongoDB Storage**: Persistent storage with MongoDB Atlas
- 🔄 **Redis Queue System**: Background job processing with BullMQ
- 👷 **Worker Processes**: Scalable concurrent job processing
- ⏰ **Cron Scheduler**: Automated hourly job imports
- 📊 **Import History Dashboard**: Track all import activities with detailed metrics
- 🔍 **Duplicate Detection**: Smart hash-based duplicate detection and updates

## Tech Stack

### Frontend
- **Next.js 16**: React framework with App Router
- **TypeScript**: Type-safe development
- **Tailwind CSS 4**: Modern utility-first CSS
- **Axios**: HTTP client for API requests

### Backend
- **Express.js**: Node.js web framework
- **MongoDB**: NoSQL database with Mongoose ODM
- **BullMQ**: Job queue management
- **Redis**: In-memory data store for queues
- **RSS Parser**: Parse RSS/XML feeds
- **Node Cron**: Task scheduling
- **Axios**: HTTP client for external APIs
- **CORS**: Enable cross-origin requests

## Architecture

### System Design
```
┌─────────────┐
│   Frontend  │ (Next.js - Port 3000)
│     (UI)    │
└──────┬──────┘
       │
┌──────▼───────────────────────────────────┐
│          Express API Server              │
│              (Port 5000)                 │
│  ┌─────────────────────────────────┐    │
│  │  - Job APIs                     │    │
│  │  - Import History APIs          │    │
│  │  - Statistics APIs              │    │
│  └─────────────┬───────────────────┘    │
└────────────────┼─────────────────────────┘
                 │
    ┌────────────┼────────────┐
    │            │            │
┌───▼────────┐  │   ┌────────▼─────┐
│  MongoDB   │  │   │    Redis     │
│   Atlas    │  │   │   (Queue)    │
└────────────┘  │   └──────┬───────┘
                │          │
          ┌─────▼──────────▼─────┐
          │   Worker Processes   │
          │  (Concurrent Jobs)   │
          │  - Import Jobs       │
          │  - Update Records    │
          │  - Handle Failures   │
          └──────────────────────┘
                 │
          ┌──────▼────────┐
          │  Cron Scheduler│
          │  (Hourly)     │
          └───────────────┘
```

### Job Import Flow
1. **Cron Scheduler** triggers hourly import
2. **Importer Service** fetches jobs from all RSS sources
3. Jobs are added to **Redis Queue**
4. **Worker processes** (concurrent) process queue items
5. Each job is checked for duplicates using hash comparison
6. New jobs are created, existing jobs are updated
7. Import logs track all activities
8. Admin dashboard displays real-time statistics

## MongoDB Collections

### jobs
Stores all job listings with:
- `title`, `description`, `link` (unique)
- `source`, `category`, `jobType`, `searchRegion`
- `company`, `location`, `salary`
- `importHash` for duplicate detection
- `lastImported` timestamp

### import_logs
Tracks import history with:
- `fileName` (API URL)
- `status` (in_progress/completed/failed)
- `totalFetched`, `totalImported`
- `newJobs`, `updatedJobs`, `failedJobs`
- `failedReasons` array with detailed errors
- `startedAt`, `completedAt`, `duration`

## API Endpoints

### Job Listing APIs
- `GET /api/jobs` - Get all jobs with optional filters
- `GET /api/jobs/category/:category` - Get jobs by category
- `GET /api/jobs/category/smm/full-time` - SMM full-time jobs
- `GET /api/jobs/category/seller/full-time/france` - Seller jobs in France
- `GET /api/jobs/category/design-multimedia` - Design jobs
- `GET /api/jobs/category/data-science` - Data science jobs
- `GET /api/jobs/category/copywriting` - Copywriting jobs
- `GET /api/jobs/category/business` - Business jobs
- `GET /api/jobs/category/management` - Management jobs

### Import Management APIs
- `GET /api/import-history` - Get import logs with pagination
- `GET /api/import-history/:id` - Get specific import log
- `POST /api/import/trigger` - Manually trigger import
- `GET /api/import/stats` - Get import statistics

### Utility APIs
- `GET /health` - Server health check

## Installation & Setup

### Prerequisites
- **Node.js** 18+ and npm
- **MongoDB Atlas** account (or local MongoDB)
- **Redis** server (local or cloud)
- Git

### Step 1: Clone Repository
```bash
git clone <repository-url>
cd artha-job-board
```

### Step 2: Install Redis

#### Windows
1. Download Redis for Windows from: https://github.com/microsoftarchive/redis/releases
2. Or use Docker: `docker run -d -p 6379:6379 redis:latest`
3. Or use WSL: `wsl sudo apt-get install redis-server`

#### macOS
```bash
brew install redis
brew services start redis
```

#### Linux
```bash
sudo apt-get install redis-server
sudo systemctl start redis
```

### Step 3: Configure Backend

```bash
cd backend

# Install dependencies
npm install

# Create .env file
```

Create `backend/.env`:
```env
PORT=5000
MONGODB_URI=mongodb+srv://jaydeepjnvmzp2002_db_user:MySecure%40123@cluster0.lymhals.mongodb.net/mydatabase?retryWrites=true&w=majority
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
WORKER_CONCURRENCY=5
```

### Step 4: Configure Frontend

```bash
cd client

# Install dependencies
npm install
```

### Step 5: Start Services

You need **3 terminals** running:

#### Terminal 1: API Server
```bash
cd backend
npm start
# Server: http://localhost:5000
```

#### Terminal 2: Worker Process
```bash
cd backend
npm run worker
# Processing jobs from queue
```

#### Terminal 3: Frontend
```bash
cd client
npm run dev
# UI: http://localhost:3000
```

#### Optional: Cron Scheduler
```bash
cd backend
npm run cron
# Schedules hourly imports
```

## Usage

### Accessing the Application

1. **Job Board**: http://localhost:3000
   - Browse all jobs
   - Search by keywords
   - Filter by categories

2. **Admin Dashboard**: http://localhost:3000/admin
   - View import history
   - Trigger manual imports
   - Check statistics

### Triggering Manual Import

**Option 1: Admin UI**
- Go to Admin Dashboard
- Click "Trigger Import Now"

**Option 2: API**
```bash
curl -X POST http://localhost:5000/api/import/trigger
```

**Option 3: Cron Job**
- Automatically runs every hour

### Worker Configuration

Edit `backend/.env`:
```env
WORKER_CONCURRENCY=5  # Concurrent jobs
```

## Admin Dashboard Features

### Statistics Overview
- **Total Jobs**: All jobs in database
- **Total Imports**: Number of import runs
- **Recent New Jobs**: New jobs from last 10 imports
- **Recent Updated**: Updated jobs from last 10 imports

### Import History Table
Columns:
- **File Name**: API URL source
- **Status**: in_progress / completed / failed
- **Total**: Total imported (new + updated)
- **New**: New records created
- **Updated**: Existing records updated
- **Failed**: Failed imports with reasons
- **Duration**: Processing time
- **Timestamps**: Start and completion

### Real-time Updates
Dashboard auto-refreshes every 10 seconds

## Project Structure

```
artha-job-board/
├── backend/
│   ├── config/
│   │   ├── mongodb.js          # MongoDB connection
│   │   ├── redis.js            # Redis connection
│   │   ├── queue.js            # BullMQ setup
│   │   └── config.example.js   # Configuration template
│   ├── models/
│   │   ├── Job.js              # Job schema
│   │   └── ImportLog.js        # Import log schema
│   ├── services/
│   │   └── jobImporter.js      # Import logic
│   ├── worker.js               # Worker process
│   ├── cron.js                 # Cron scheduler
│   ├── server.js               # API server
│   ├── package.json
│   └── .env                    # Environment variables
├── client/
│   ├── app/
│   │   ├── admin/
│   │   │   └── page.tsx        # Admin dashboard
│   │   ├── page.tsx            # Main job board
│   │   ├── layout.tsx          # Root layout
│   │   └── globals.css         # Global styles
│   ├── package.json
│   └── next.config.ts
└── README.md
```

## Environment Variables

### Backend (.env)
```env
PORT=5000
MONGODB_URI=<your-mongodb-connection-string>
REDIS_HOST=127.0.0.1
REDIS_PORT=6379
REDIS_PASSWORD=
WORKER_CONCURRENCY=5
```

## Development

### Running in Development

**Start all services:**
```bash
# Terminal 1
cd backend && npm start

# Terminal 2
cd backend && npm run worker

# Terminal 3
cd client && npm run dev
```

**Optional: Enable cron:**
```bash
# Terminal 4
cd backend && npm run cron
```

### Building for Production

```bash
# Build frontend
cd client
npm run build

# Start production server
npm start
```

## Testing

### Test API Endpoints

```bash
# Health check
curl http://localhost:5000/health

# Get all jobs
curl http://localhost:5000/api/jobs

# Trigger import
curl -X POST http://localhost:5000/api/import/trigger

# Get import history
curl http://localhost:5000/api/import-history

# Get statistics
curl http://localhost:5000/api/import/stats
```

### Monitor Redis Queue

Install Redis CLI:
```bash
redis-cli
> KEYS *
> LLEN bull:job-import:waiting
> LRANGE bull:job-import:waiting 0 -1
```

## Troubleshooting

### Redis Connection Error
- Ensure Redis is running: `redis-cli ping` should return `PONG`
- Check `REDIS_HOST` and `REDIS_PORT` in `.env`
- Verify firewall settings

### MongoDB Connection Error
- Verify connection string in `.env`
- Check MongoDB Atlas IP whitelist
- Ensure credentials are correct

### Worker Not Processing Jobs
- Ensure worker process is running
- Check Redis connectivity
- Verify queue is configured correctly

### No Jobs Imported
- Check network connectivity
- Verify RSS feed URLs are accessible
- Check browser console for errors

## Performance

### Optimizations
- Indexed database queries
- Concurrent worker processing
- Batch job processing
- Queue-based architecture
- Duplicate detection via hashing

### Scaling
- Increase `WORKER_CONCURRENCY` for faster processing
- Add more worker instances
- Use Redis Cluster for high availability
- Implement MongoDB sharding for large datasets

## Security

- MongoDB authentication enabled
- CORS configured for frontend
- Environment variables for secrets
- Input validation and sanitization
- Error handling and logging

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the ISC License.

## Author

Developed for Artha Job Board

## Acknowledgments

- **Jobicy** for providing job feed APIs
- **HigherEdJobs** for RSS feed access
- **BullMQ** for queue management
- **MongoDB** for database
- **Next.js** and **Tailwind CSS** communities
