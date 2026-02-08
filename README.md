# Task Manager - Full Stack Application

A complete task manager web application with JWT authentication, built with Node.js/Express backend and React frontend.

## 📁 Project Structure

```
task-manager/
├── backend/
│   ├── models/
│   │   ├── User.js          # User model (email, passwordHash)
│   │   └── Task.js          # Task model (userId, text, done)
│   ├── routes/
│   │   ├── auth.js          # Auth routes (register, login)
│   │   └── tasks.js         # Task CRUD routes
│   ├── middleware/
│   │   └── auth.js          # JWT authentication middleware
│   ├── server.js            # Express app entry point
│   ├── package.json
│   └── .env.example
│
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── pages/
    │   │   ├── Login.js     # Login page
    │   │   ├── Register.js  # Registration page
    │   │   └── Tasks.js     # Main task manager page
    │   ├── api.js           # Axios API client
    │   ├── App.js           # Main app with routing
    │   ├── index.js         # React entry point
    │   └── index.css        # Styles
    ├── package.json
    └── .env.example
```

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ installed
- MongoDB Atlas account (free tier works)

### Step 1: Set up MongoDB Atlas

1. Go to https://www.mongodb.com/atlas
2. Create a free account and a new cluster
3. Create a database user with password
4. Add your IP to Network Access (or 0.0.0.0/0 for anywhere)
5. Get your connection string: `mongodb+srv://<user>:<password>@cluster.mongodb.net/taskmanager`

### Step 2: Backend Setup

```bash
# Navigate to backend
cd task-manager/backend

# Install dependencies
npm install

# Create .env file
cp .env.example .env

# Edit .env with your values:
# MONGODB_URI=mongodb+srv://youruser:yourpass@cluster.mongodb.net/taskmanager?retryWrites=true&w=majority
# JWT_SECRET=any-random-string-at-least-32-chars
# PORT=5000
# FRONTEND_URL=http://localhost:3000

# Start the server
npm run dev
```

✅ **Verify backend is running:**
```bash
curl http://localhost:5000/api/health
# Expected: {"status":"ok","timestamp":"..."}
```

### Step 3: Frontend Setup

```bash
# Open new terminal, navigate to frontend
cd task-manager/frontend

# Install dependencies
npm install

# Create .env file (optional, defaults work for local)
cp .env.example .env

# Start React app
npm start
```

✅ **Verify frontend is running:**
- Open http://localhost:3000 in browser
- You should see the login page

## 🔍 API Endpoints

### Authentication
| Method | Endpoint | Body | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | `{email, password}` | Register new user |
| POST | `/api/auth/login` | `{email, password}` | Login, returns token |

### Tasks (requires `Authorization: Bearer <token>`)
| Method | Endpoint | Query/Body | Description |
|--------|----------|------------|-------------|
| GET | `/api/tasks` | `?done=true\|false&q=...&page=1&limit=5` | List tasks with filters |
| POST | `/api/tasks` | `{text}` | Create task |
| PUT | `/api/tasks/:id` | `{text?, done?}` | Update task |
| DELETE | `/api/tasks/:id` | - | Delete task |

## ✅ Verification Checklist

### With cURL (Backend)

```bash
# 1. Health check
curl http://localhost:5000/api/health

# 2. Register user
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'

# 3. Login (save the token!)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"password123"}'
# Response: {"token":"eyJ...","user":{...}}

# 4. Create task (replace TOKEN with actual token)
curl -X POST http://localhost:5000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"text":"My first task"}'

# 5. Get tasks
curl http://localhost:5000/api/tasks \
  -H "Authorization: Bearer TOKEN"

# 6. Update task (replace TASK_ID)
curl -X PUT http://localhost:5000/api/tasks/TASK_ID \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer TOKEN" \
  -d '{"done":true}'

# 7. Delete task
curl -X DELETE http://localhost:5000/api/tasks/TASK_ID \
  -H "Authorization: Bearer TOKEN"
```

### With Browser (Frontend)

1. ✅ Open http://localhost:3000 → See login page
2. ✅ Click "Register" link → Create account
3. ✅ After register → Redirected to tasks page
4. ✅ Add a task → Task appears in list
5. ✅ Check the checkbox → Task marked as done
6. ✅ Click "Edit" → Edit text, save
7. ✅ Click "Delete" → Task removed
8. ✅ Add 6+ tasks → Pagination appears
9. ✅ Use filter buttons → All/Active/Completed work
10. ✅ Type in search → Tasks filtered by keyword
11. ✅ Refresh page → Filter persists (localStorage)
12. ✅ Click "Logout" → Redirected to login

## 🌐 Deployment

### Backend on Render

1. Push backend to GitHub (separate repo or subfolder)

2. Go to https://render.com → New Web Service

3. Connect your GitHub repo

4. Settings:
   - **Name:** `task-manager-api`
   - **Root Directory:** `backend` (if monorepo)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`

5. Environment Variables:
   ```
   MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/taskmanager?retryWrites=true&w=majority
   JWT_SECRET=your-production-secret-key-change-this
   FRONTEND_URL=https://your-app.vercel.app
   NODE_ENV=production
   ```

6. Deploy → Get URL like `https://task-manager-api.onrender.com`

### Frontend on Vercel

1. Push frontend to GitHub

2. Go to https://vercel.com → Import Project

3. Connect your GitHub repo

4. Settings:
   - **Framework Preset:** Create React App
   - **Root Directory:** `frontend` (if monorepo)

5. Environment Variables:
   ```
   REACT_APP_API_URL=https://task-manager-api.onrender.com/api
   ```

6. Deploy → Get URL like `https://task-manager.vercel.app`

7. **Important:** Update Render's `FRONTEND_URL` to your Vercel URL

## 🔧 Common Issues & Fixes

### CORS Error
**Symptom:** Network errors, "blocked by CORS policy"
**Fix:** Ensure `FRONTEND_URL` in backend .env matches your frontend URL exactly

### MongoDB Connection Failed
**Symptom:** "MongoDB connection error" on startup
**Fix:** 
- Check MONGODB_URI format
- Ensure IP whitelist includes your IP (or 0.0.0.0/0)
- Verify username/password

### Token Invalid/Expired
**Symptom:** 401 errors after login
**Fix:**
- Check `JWT_SECRET` is set
- Token expires in 7 days, re-login if expired

### Render Free Tier Sleep
**Symptom:** First request takes 30+ seconds
**Fix:** Free tier sleeps after 15min inactivity. First request wakes it up.

### Proxy Error (Development)
**Symptom:** API calls fail in development
**Fix:** Ensure backend runs on port 5000 and `REACT_APP_API_URL=http://localhost:5000/api`

## 📝 Features Implemented

- ✅ JWT Authentication (register/login)
- ✅ Password hashing with bcrypt
- ✅ CRUD operations for tasks
- ✅ Filter by status (All/Active/Completed)
- ✅ Search by keyword
- ✅ Pagination (5 items per page)
- ✅ Task counters (total/completed/active)
- ✅ Filter persistence in localStorage
- ✅ Responsive CSS design
- ✅ Error handling with clear messages
- ✅ Protected routes

## 🎯 Technology Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- JWT for authentication
- bcryptjs for password hashing
- express-validator for validation

**Frontend:**
- React 18 (Create React App)
- React Router v6
- Axios for API calls
- CSS (no framework)
