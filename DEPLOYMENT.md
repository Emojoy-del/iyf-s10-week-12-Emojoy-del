# Community Hub - Deployment Guide

## Overview

This project uses a monorepo structure with:

- **Backend**: Express.js API server
- **Frontend**: React with Vite

Deployment options:

1. **Option A**: Backend on Render + Frontend on Vercel
2. **Option B**: Full deployment on Render (both frontend and backend)

---

## Task 23: Backend Setup & API Integration

### ✅ Task 23.1: React API Service

- Updated `frontend/src/services/api.js` with:
  - Generic `request()` function with auth headers
  - 401 error handling and automatic logout
  - `authAPI` for login/register/getMe
  - `postsAPI` for CRUD operations
  - `commentsAPI` for comment operations

### ✅ Task 23.2: Authentication Context

- Created `frontend/src/context/AuthContext.jsx`
  - `AuthProvider` component with user state and session persistence
  - `useAuth()` hook for accessing auth context
  - Automatic token recovery on mount
- Created `frontend/src/components/ProtectedRoute.jsx`
  - Redirects unauthenticated users to `/login`
  - Preserves original location for post-login redirect

### ✅ Task 23.3: CORS Configuration

- Backend CORS configured in `backend/app.js`
- Allows requests from:
  - `http://localhost:5173` (Vite dev)
  - `http://localhost:3000` (Local fallback)
  - Production URL from `FRONTEND_URL` env var

### ✅ Task 23.4: Environment Variables

**Backend** (`backend/.env`):

```
NODE_ENV=development
PORT=3000
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/dbname
JWT_SECRET=your-secret-key-min-32-characters
JWT_EXPIRES_IN=7d
FRONTEND_URL=http://localhost:5173
```

**Frontend** (`frontend/.env`):

```
VITE_API_URL=http://localhost:3000/api
```

### ✅ Task 23.5: Production Build

Build frontend:

```bash
cd frontend
npm run build
```

Server serves static files when `NODE_ENV=production`:

```javascript
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}
```

---

## Task 24: Deployment

### Task 24.1: Deploy Backend to Render

#### Prerequisites

- GitHub account with repo pushed
- MongoDB Atlas connection string
- Render account (free tier available)

#### Steps

1. **Go to render.com** and sign up with GitHub

2. **Create Web Service**:
   - Click "New" → "Web Service"
   - Connect your GitHub repo
   - Select the repository

3. **Configure Service**:
   - **Name**: `community-hub-api`
   - **Branch**: `main`
   - **Root Directory**: `backend` (if monorepo)
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`

4. **Add Environment Variables** (in Render dashboard):

   ```
   NODE_ENV=production
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/dbname
   JWT_SECRET=your-production-secret-key-min-32-chars
   FRONTEND_URL=https://your-frontend-url.vercel.app
   ```

5. **Deploy**:
   - Click "Create Web Service"
   - Wait for deployment
   - Test: `https://your-app.onrender.com/api/health`

---

### Task 24.2: Deploy Frontend to Vercel

#### Prerequisites

- GitHub account with repo pushed
- Vercel account (free tier available)

#### Steps

1. **Go to vercel.com** and sign up with GitHub

2. **Import Project**:
   - Click "New Project"
   - Import your GitHub repository

3. **Configure Project**:
   - **Framework Preset**: Vite
   - **Root Directory**: `frontend` (if monorepo)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`

4. **Add Environment Variables**:

   ```
   VITE_API_URL=https://your-api.onrender.com/api
   ```

5. **Deploy**:
   - Click "Deploy"
   - Wait for build and deployment
   - Test: `https://your-app.vercel.app`

---

### Task 24.3: Full Deploy to Render (Optional)

Deploy both frontend and backend to single Render service:

#### Setup Root package.json Scripts

Already configured in `package.json`:

```json
{
  "scripts": {
    "build": "npm --prefix backend install && npm --prefix backend run build && npm --prefix frontend install && npm --prefix frontend run build",
    "start": "npm --prefix backend run start"
  }
}
```

#### Backend Serves Frontend

The backend's `app.js` already includes:

```javascript
if (process.env.NODE_ENV === "production") {
  app.use(express.static(path.join(__dirname, "../frontend/dist")));

  app.get("*", (req, res) => {
    res.sendFile(path.join(__dirname, "../frontend/dist/index.html"));
  });
}
```

#### Configure Render

- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Environment**: Set `NODE_ENV=production`

---

### Task 24.4: Health Check & Monitoring

#### Health Endpoint

Already implemented in `backend/routes/health.js`:

```
GET /api/health
```

Returns:

```json
{
  "status": "ok",
  "timestamp": "2026-05-09T10:30:00.000Z",
  "uptime": 3600,
  "database": "connected"
}
```

#### Configure Render Health Check

In Render dashboard:

- **Health Check Path**: `/api/health`
- **Check Interval**: 5 minutes
- **Failure Threshold**: 3 checks

---

## Development

### Run Locally

**Concurrently** (both frontend and backend):

```bash
npm run dev
```

**Separately**:

```bash
# Terminal 1: Backend
cd backend
npm run dev

# Terminal 2: Frontend
cd frontend
npm run dev
```

**Test Backend**:

```bash
curl http://localhost:3000/api/health
```

**Frontend** will be at `http://localhost:5173`

---

## Troubleshooting

### CORS Errors

- Check `FRONTEND_URL` env var matches frontend URL
- Ensure `Authorization` header is allowed in CORS config
- Verify token is in localStorage

### 401 Unauthorized

- Token may have expired
- JWT_SECRET mismatch between backend and frontend
- Check `/auth/me` endpoint implementation

### Database Connection Failed

- Verify `MONGODB_URI` is correct
- Check MongoDB Atlas IP whitelist allows Render/Vercel IPs
- Test connection string locally

### Health Check Failing

- Verify database connection
- Check logs: `GET /api/health` should return 200 OK
- Ensure mongoose is properly initialized

---

## Environment Checklist

Before deployment:

- [ ] Backend `.env` has all required variables
- [ ] Frontend `.env` has correct API_URL
- [ ] MongoDB Atlas connection string is valid
- [ ] JWT_SECRET is at least 32 characters
- [ ] FRONTEND_URL points to production frontend
- [ ] CORS allows production domains
- [ ] Build commands work locally
- [ ] Health check returns 200 OK
