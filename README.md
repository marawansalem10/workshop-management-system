# Fullstack Production Management System

A production-ready full-stack application for tracking daily production entries, waste calculations, and generating comprehensive reports. Built with React (Vite) frontend and Express/Mongoose backend, served from a single Node.js process.

## 📸 Screenshots

<!-- Add screenshots here -->
- **Entry Form**: Dynamic batch entry form with live waste calculation
- **Reports Dashboard**: Technician and stage production reports with CSV export
- **Production Overview**: Real-time production tracking and analytics

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- MongoDB (local or remote)
- npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd fullstackproject

# Copy environment template
cp env.example .env

# Install dependencies
npm install --prefix backend
npm install --prefix frontend
```

### Environment Setup

Edit `backend/.env` or root `.env`:

```env
MONGO_URI=mongodb://127.0.0.1:27017/fullstackproject
PORT=5000
```

### Running Development Servers

**Option 1: Separate servers (recommended for development)**

```bash
# Terminal 1: Backend (with hot reload)
npm run dev

# Terminal 2: Frontend (Vite dev server)
npm run frontend:dev
```

- Backend: `http://localhost:5000`
- Frontend: `http://localhost:3000`

**Option 2: Production mode (single server)**

```bash
# Build frontend first
npm run frontend:build

# Start production server
npm start
```

- Application: `http://localhost:5000` (serves both API and frontend)

## 📚 API Documentation

### Base URL

```
http://localhost:5000/api
```

### Health Check

**GET** `/api/health`

Returns server status.

**Response:**
```json
{
  "ok": true
}
```

### Daily Entries

#### Create Entry

**POST** `/api/entries`

Creates a new daily production entry. Waste is automatically calculated as `weightBefore - weightAfter`.

**Request Body:**
```json
{
  "stageId": "507f1f77bcf86cd799439011",
  "technicianId": "507f1f77bcf86cd799439012",
  "machineId": "507f1f77bcf86cd799439013",
  "batchNumber": "BATCH-2025-001",
  "weightBefore": 150.5,
  "weightAfter": 120.25,
  "date": "2025-11-18T10:00:00.000Z"
}
```

**Validation Rules:**
- All fields are required
- `weightBefore` and `weightAfter` must be ≥ 0
- `weightAfter` cannot exceed `weightBefore`
- Duplicate entries (same technician, stage, batch, date) are rejected

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439014",
  "stageId": "507f1f77bcf86cd799439011",
  "technicianId": "507f1f77bcf86cd799439012",
  "machineId": "507f1f77bcf86cd799439013",
  "batchNumber": "BATCH-2025-001",
  "weightBefore": 150.5,
  "weightAfter": 120.25,
  "waste": 30.25,
  "date": "2025-11-18T10:00:00.000Z",
  "createdAt": "2025-11-18T10:05:00.000Z"
}
```

**Error Responses:**
- `400`: Validation error or duplicate entry
- `500`: Server error

#### Get Entries

**GET** `/api/entries?from=DATE&to=DATE&technicianId=ID&stageId=ID`

Retrieves entries with optional filters. Results include populated technician and stage names.

**Query Parameters:**
- `from` (optional): Start date (ISO 8601)
- `to` (optional): End date (ISO 8601)
- `technicianId` (optional): Filter by technician
- `stageId` (optional): Filter by stage

**Example:**
```
GET /api/entries?from=2025-11-01T00:00:00.000Z&to=2025-11-30T23:59:59.999Z&technicianId=507f1f77bcf86cd799439012
```

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439014",
    "technicianId": {
      "_id": "507f1f77bcf86cd799439012",
      "name": "John Doe"
    },
    "machineId": "507f1f77bcf86cd799439013",
    "stageId": {
      "_id": "507f1f77bcf86cd799439011",
      "name": "Mixing"
    },
    "batchNumber": "BATCH-2025-001",
    "weightBefore": 150.5,
    "weightAfter": 120.25,
    "waste": 30.25,
    "date": "2025-11-18T10:00:00.000Z",
    "createdAt": "2025-11-18T10:05:00.000Z"
  }
]
```

### Technicians

#### List Technicians

**GET** `/api/technicians`

Returns all technicians.

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439012",
    "name": "John Doe",
    "code": "TECH-001",
    "machineIds": ["507f1f77bcf86cd799439013"],
    "createdAt": "2025-11-01T08:00:00.000Z",
    "updatedAt": "2025-11-18T10:00:00.000Z"
  }
]
```

#### Create Technician

**POST** `/api/technicians`

**Request Body:**
```json
{
  "name": "John Doe",
  "code": "TECH-001",
  "machineIds": ["507f1f77bcf86cd799439013"]
}
```

**Response:**
```json
{
  "_id": "507f1f77bcf86cd799439012",
  "name": "John Doe",
  "code": "TECH-001",
  "machineIds": ["507f1f77bcf86cd799439013"],
  "createdAt": "2025-11-18T10:00:00.000Z",
  "updatedAt": "2025-11-18T10:00:00.000Z"
}
```

### Machines

#### List Machines

**GET** `/api/machines`

Returns all machines.

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439013",
    "name": "Mixer A",
    "code": "MACH-001",
    "stageId": "507f1f77bcf86cd799439011",
    "createdAt": "2025-11-01T08:00:00.000Z",
    "updatedAt": "2025-11-18T10:00:00.000Z"
  }
]
```

#### Create Machine

**POST** `/api/machines`

**Request Body:**
```json
{
  "name": "Mixer A",
  "code": "MACH-001",
  "stageId": "507f1f77bcf86cd799439011"
}
```

### Stages

#### List Stages

**GET** `/api/stages`

Returns all stages, typically ordered by `order` field.

**Response:**
```json
[
  {
    "_id": "507f1f77bcf86cd799439011",
    "name": "Mixing",
    "order": 1,
    "createdAt": "2025-11-01T08:00:00.000Z",
    "updatedAt": "2025-11-18T10:00:00.000Z"
  }
]
```

#### Create Stage

**POST** `/api/stages`

**Request Body:**
```json
{
  "name": "Mixing",
  "order": 1
}
```

### Reports

#### Technician Production Report

**GET** `/api/reports/technician-production?from=DATE&to=DATE&technicianId=ID`

Aggregates production data by technician. All numeric values are rounded to 2 decimal places.

**Query Parameters:**
- `from` (optional): Start date (ISO 8601)
- `to` (optional): End date (ISO 8601)
- `technicianId` (optional): Filter by specific technician

**Response:**
```json
[
  {
    "technicianId": "507f1f77bcf86cd799439012",
    "technicianName": "John Doe",
    "totalProduced": 1250.75,
    "totalWaste": 245.50,
    "countEntries": 15
  }
]
```

#### Stage Production Report

**GET** `/api/reports/stage-production?from=DATE&to=DATE&stageId=ID`

Aggregates production data by stage.

**Query Parameters:**
- `from` (optional): Start date (ISO 8601)
- `to` (optional): End date (ISO 8601)
- `stageId` (optional): Filter by specific stage

**Response:**
```json
[
  {
    "stageId": "507f1f77bcf86cd799439011",
    "stageName": "Mixing",
    "totalProduced": 3500.25,
    "totalWaste": 680.75
  }
]
```

## 📊 Data Model

### Entity Relationship Diagram

```
┌─────────────┐
│   Stage     │
│─────────────│
│ _id         │
│ name        │
│ order       │
└──────┬──────┘
       │
       │ 1:N
       │
┌──────▼──────┐      ┌──────────────┐
│   Machine   │      │  Technician │
│─────────────│      │─────────────│
│ _id         │      │ _id         │
│ name        │◄─────┤ name        │
│ code (unique)│     │ code (unique)│
│ stageId     │      │ machineIds[]│
└──────┬──────┘      └──────────────┘
       │
       │ N:1
       │
┌──────▼──────────────┐
│    DailyEntry       │
│─────────────────────│
│ _id                 │
│ technicianId (ref)  │
│ machineId (ref)     │
│ stageId (ref)       │
│ batchNumber         │
│ weightBefore        │
│ weightAfter         │
│ waste (auto-calc)   │
│ date                │
│ createdAt           │
└─────────────────────┘
       │
       │ N:1
       │
┌──────▼──────┐
│    Batch    │
│─────────────│
│ _id         │
│ stageId     │
│ batchNumber │
│ createdAt   │
└─────────────┘
```

### Model Schemas

#### Stage
- `name` (String, required): Stage name
- `order` (Number, required, min: 0): Display order

#### Machine
- `name` (String, required): Machine name
- `code` (String, required, unique, uppercase): Machine code
- `stageId` (ObjectId, required, ref: Stage): Associated stage

#### Technician
- `name` (String, required): Technician name
- `code` (String, required, unique, uppercase): Technician code
- `machineIds` (Array[ObjectId], ref: Machine): Assigned machines

#### Batch
- `stageId` (ObjectId, required, ref: Stage): Associated stage
- `batchNumber` (String, required, unique, uppercase): Batch identifier
- `createdAt` (Date, default: now): Creation timestamp

#### DailyEntry
- `technicianId` (ObjectId, required, ref: Technician): Entry technician
- `machineId` (ObjectId, required, ref: Machine): Used machine
- `stageId` (ObjectId, required, ref: Stage): Production stage
- `batchNumber` (String, required, uppercase): Batch identifier
- `weightBefore` (Number, required, min: 0): Initial weight
- `weightAfter` (Number, required, min: 0): Final weight
- `waste` (Number, auto-calculated): `weightBefore - weightAfter`
- `date` (Date, required): Entry date
- `createdAt` (Date, default: now): Creation timestamp

**Business Rules:**
- `waste` is automatically computed before save
- `weightAfter` cannot exceed `weightBefore`
- Duplicate entries (technician + stage + batch + date) are prevented

## 🧪 Testing

### Backend Tests

Run Jest test suite:

```bash
cd backend
npm test
```

**Test Coverage:**
- DailyEntry waste calculation
- Technician production aggregation
- Stage production aggregation

**Test Files:**
- `backend/tests/dailyEntry.test.js`
- `backend/tests/reports.test.js`

### Manual API Testing

**Using curl:**

```bash
# Health check
curl http://localhost:5000/api/health

# Create stage
curl -X POST http://localhost:5000/api/stages \
  -H "Content-Type: application/json" \
  -d '{"name":"Mixing","order":1}'

# Create entry
curl -X POST http://localhost:5000/api/entries \
  -H "Content-Type: application/json" \
  -d '{
    "stageId":"STAGE_ID",
    "technicianId":"TECH_ID",
    "machineId":"MACHINE_ID",
    "batchNumber":"BATCH-001",
    "weightBefore":150,
    "weightAfter":120,
    "date":"2025-11-18T10:00:00.000Z"
  }'

# Get entries
curl "http://localhost:5000/api/entries?from=2025-11-01T00:00:00.000Z&to=2025-11-30T23:59:59.999Z"

# Get technician report
curl "http://localhost:5000/api/reports/technician-production?from=2025-11-01T00:00:00.000Z&to=2025-11-30T23:59:59.999Z"
```

**Using Postman:**
- Import the API endpoints from the examples above
- Set base URL: `http://localhost:5000/api`
- Use JSON request bodies as shown in API documentation

## 🚀 Deployment

### Production Build

1. **Build frontend:**
   ```bash
   npm run frontend:build
   ```
   This creates optimized production assets in `frontend/dist/`.

2. **Set environment variables:**
   ```bash
   # In backend/.env or root .env
   MONGO_URI=mongodb://your-mongo-uri/fullstackproject
   PORT=5000
   NODE_ENV=production
   ```

3. **Start production server:**
   ```bash
   npm start
   ```
   Express serves both API routes and the frontend build from a single process.

### Docker Deployment

**Build image:**
```bash
docker build -t fullstack-app .
```

**Run container:**
```bash
docker run -p 5000:5000 \
  --env-file .env \
  fullstack-app
```

**Docker Compose (optional):**
```yaml
version: '3.8'
services:
  app:
    build: .
    ports:
      - "5000:5000"
    environment:
      - MONGO_URI=mongodb://mongo:27017/fullstackproject
      - NODE_ENV=production
    depends_on:
      - mongo
  mongo:
    image: mongo:7
    volumes:
      - mongo-data:/data/db
volumes:
  mongo-data:
```

### Platform-Specific Deployment

**Heroku:**
```bash
heroku create your-app-name
heroku config:set MONGO_URI=your-mongo-uri
git push heroku main
```

**Vercel / Netlify:**
- Deploy frontend separately (Vite build)
- Deploy backend as serverless functions or separate service
- Update frontend API base URL for production

**AWS / GCP / Azure:**
- Use container services (ECS, Cloud Run, Container Instances)
- Configure MongoDB Atlas or managed database
- Set environment variables in platform settings

## 📁 Project Structure

```
fullstackproject/
├── backend/
│   ├── models/          # Mongoose schemas (.js)
│   │   ├── Stage.js
│   │   ├── Machine.js
│   │   ├── Technician.js
│   │   ├── Batch.js
│   │   └── DailyEntry.js
│   ├── routes/          # Express route handlers (.js)
│   │   ├── entries.js
│   │   ├── technicians.js
│   │   ├── machines.js
│   │   ├── stages.js
│   │   └── reports.js
│   ├── tests/           # Jest test suites
│   │   ├── dailyEntry.test.js
│   │   └── reports.test.js
│   ├── scripts/         # Utility scripts
│   │   └── verifyModels.js
│   ├── server.js        # Express app entry point
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── components/  # React components (.jsx only)
│   │   │   └── EntryForm.jsx
│   │   ├── pages/       # Page components (.jsx only)
│   │   │   └── Reports.jsx
│   │   ├── App.jsx      # Main app component
│   │   └── main.jsx     # React entry point
│   ├── dist/            # Production build (generated)
│   └── package.json
├── env.example          # Environment template
├── Dockerfile           # Container definition
├── package.json         # Root scripts
└── README.md           # This file
```

## 🔧 Technology Stack

**Frontend:**
- React 19
- Vite 5
- All components use `.jsx` extension

**Backend:**
- Node.js 18+
- Express 4.18
- Mongoose 8
- MongoDB

**Testing:**
- Jest 29
- MongoDB Memory Server

**Deployment:**
- Docker (optional)
- Single-process Express server

## 📝 License

[Your License Here]

## 🤝 Contributing

[Contributing guidelines]

## 📧 Contact

[Contact information]
