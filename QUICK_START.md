# AlgoPulse AI — Quick Start Guide

Get the project running in 5 minutes.

---

## 🚀 Start Development Locally

### Prerequisites

- Node.js (v18+)
- MongoDB (local or Atlas)
- Gemini API key from https://ai.google.dev

### Step 1: Backend Setup (2 minutes)

```bash
cd backend
npm install

# Create .env file with:
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/algopulse
JWT_SECRET=your_secret_key_here
GEMINI_API_KEY=AIzaSy...
GEMINI_MODEL=models/gemini-2.5-flash

# Start backend
npm start
```

Backend running at: `http://localhost:5000`

### Step 2: Frontend Setup (2 minutes)

```bash
cd frontend
npm install

# Start frontend
npm run dev
```

Frontend running at: `http://localhost:5173`

### Step 3: Database (1 minute)

```bash
# Make sure MongoDB is running
mongosh

# Connect to algopulse database
use algopulse
```

Done! 🎉

---

## 📝 First Test

### Register New User

1. Go to `http://localhost:5173`
2. Click "Get Started"
3. Enter email + password
4. Click "Sign Up"

### Connect a Platform

1. Go to Settings page
2. Enter your LeetCode username
3. Click "Sync"
4. Wait 5-10 seconds

### View Dashboard

1. Go to Dashboard
2. You should see:
   - Stats cards (problems solved, rating, etc.)
   - Activity heatmap
   - Skill prediction charts
   - Difficulty radar

---

## 🔧 Common Commands

```bash
# Backend
npm start              # Start server with nodemon
npm run lint           # Check code quality
npm test              # Run tests (if configured)

# Frontend
npm run dev           # Start dev server with HMR
npm run build         # Build for production
npm run preview       # Preview production build
npm run lint          # Check code quality
```

---

## 🐛 Troubleshooting

### Port 5000 Already in Use

```bash
# Find and kill process on port 5000
lsof -ti:5000 | xargs kill -9

# Or change PORT in backend/.env to 5001
```

### MongoDB Connection Failed

```bash
# Start MongoDB
mongod

# Or use MongoDB Atlas
# Update MONGO_URI in .env to: mongodb+srv://user:pass@cluster.mongodb.net/algopulse
```

### Frontend Blank Page After Login

1. Open browser DevTools (F12)
2. Check console for errors
3. Check Network tab for failed API calls
4. Ensure backend is running on correct port

### "Cannot GET /api/..."

- Backend not running
- Wrong API URL in frontend
- Check both are on correct ports

---

## 📚 Documentation Files

| File                        | Purpose                    |
| --------------------------- | -------------------------- |
| `PROJECT_LEARNING_GUIDE.md` | Learn how everything works |
| `DEPLOYMENT_CHECKLIST.md`   | Deploy to production       |
| `INTERVIEW_QA.md`           | Prepare for interviews     |
| `SESSION_SUMMARY.md`        | What was done this session |
| `README.md`                 | Project overview           |

---

## 🌐 Deployment (5 minutes)

### Deploy Frontend to Vercel

```bash
npm run build
# Push to GitHub
# Connect Vercel to repo
# Done! Get live URL
```

### Deploy Backend to Render

1. Create account at render.com
2. New → Web Service
3. Connect GitHub repo
4. Set environment variables
5. Deploy button

### Deploy Database to MongoDB Atlas

1. Create account at mongodb.com
2. Create cluster (free tier)
3. Copy connection string
4. Update backend MONGO_URI

---

## 🎓 Next Steps

1. **Explore Code**: Open `frontend/src/components/Dashboard.jsx` and `backend/src/routes/skillRoutes.js`
2. **Read Docs**: Start with `PROJECT_LEARNING_GUIDE.md` to understand architecture
3. **Try Features**: Connect different platforms, view AI insights, check leaderboard
4. **Deploy**: Follow `DEPLOYMENT_CHECKLIST.md` to go live
5. **Interview Prep**: Use `INTERVIEW_QA.md` to prepare explanations

---

## 💬 Help

**Error?** Check the console output and search the error message in:

- Backend logs (terminal running `npm start`)
- Frontend console (DevTools F12)
- `DEPLOYMENT_CHECKLIST.md` troubleshooting section

**Code question?** Look in `PROJECT_LEARNING_GUIDE.md` for detailed explanations

**Interview prep?** Read `INTERVIEW_QA.md` for common questions and answers

---

**Happy coding! 🚀**
