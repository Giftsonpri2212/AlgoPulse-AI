# AlgoPulse AI — Competitive Programming Analytics Platform

> A full-stack SaaS analytics dashboard that tracks your progress across **LeetCode**, **Codeforces**, and **CodeChef** — with AI-powered insights, skill prediction, and personalized learning paths.

![AlgoPulse AI](https://img.shields.io/badge/AlgoPulse-AI-6366f1?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61dafb?style=flat-square&logo=react)
![Node.js](https://img.shields.io/badge/Node.js-Express-339933?style=flat-square&logo=node.js)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47a248?style=flat-square&logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-CSS-38bdf8?style=flat-square&logo=tailwind-css)

---

## ✨ Features

| Feature                        | Description                                                                       |
| ------------------------------ | --------------------------------------------------------------------------------- |
| 🔗 **Multi-Platform Tracking** | Sync stats from LeetCode, Codeforces, and CodeChef in one place                   |
| 📊 **Analytics Dashboard**     | Difficulty breakdown, topic mastery radar, solving velocity, readiness score      |
| 🔥 **Activity Heatmap**        | GitHub-style heatmap with month gaps and per-day submission detail                |
| 🤖 **Skill Prediction AI**     | ML-weighted model predicts your skill score and future rating (LC / CF / CC tabs) |
| 🧠 **AI Insights**             | Gemini-powered analysis, personalized roadmap, and doubt solver                   |
| 🏆 **Contest History**         | Full contest timeline with rating charts for all platforms                        |
| 📈 **Global Leaderboard**      | Rank users by solved count, rating, and streak                                    |
| 📚 **DSA Learning Paths**      | Curated paths: Striver A2Z, NeetCode 150, LeetCode 75, Blind 75                   |
| 💡 **Recommendations**         | AI-generated problem suggestions based on your weak topics                        |
| 🌙 **Dark / Light Mode**       | Animated pill toggle with full theme adaptation                                   |
| ⚡ **Auto Sync**               | Cron job auto-refreshes platform data in the background                           |

---

## 🛠️ Tech Stack

### Frontend

- **React 19** + **Vite 7**
- **Tailwind CSS 3.4** — dark/light theme via CSS variables
- **Recharts** — rating charts, radar, pie, line charts
- **Framer Motion** — page and card animations
- **Axios** — API communication
- **React Icons** — icon library

### Backend

- **Node.js** + **Express 5**
- **MongoDB** + **Mongoose 9**
- **Redis** (ioredis) — response caching
- **JWT** + **bcryptjs** — authentication
- **Google Generative AI** (Gemini) — AI insights & doubt solver
- **node-cron** — scheduled platform sync
- **Socket.io** — real-time updates
- **Cheerio + Axios** — platform data scraping

---

## 📁 Project Structure

```
TabTracker/
├── frontend/
│   ├── src/
│   │   ├── pages/          # 13 pages: Dashboard, AIInsights, Leaderboard, etc.
│   │   ├── components/     # Navbar, TopBar, ActivityHeatmap, SkillPredictionCard, etc.
│   │   │   ├── ui/         # Modals, tooltips, platform logos, streak alert
│   │   │   └── charts/     # Chart subcomponents
│   │   ├── services/       # API service layer (api.js)
│   │   └── index.css       # CSS variables for theming
│   └── tailwind.config.js
│
└── backend/
    ├── src/
    │   ├── controllers/    # 9 controllers: auth, platform, stats, analytics, skill, etc.
    │   ├── models/         # 7 models: User, LeetCodeStats, CodeforcesStats, etc.
    │   ├── routes/         # 7 route files
    │   ├── services/       # 14 services: platform scrapers, AI, analytics, ranking
    │   └── utils/
    ├── app.js
    └── server.js
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- Redis (local or Upstash)
- Google Gemini API key

### 1. Clone the Repository

```bash
git clone https://github.com/your-username/TabTracker.git
cd TabTracker
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create `.env`:

```env
PORT=5000
MONGO_URI=mongodb://localhost:27017/tabtracker
JWT_SECRET=your_jwt_secret_here
REDIS_URL=redis://localhost:6379
GEMINI_API_KEY=your_gemini_api_key_here
```

Start backend:

```bash
npm run dev
```

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

App runs at **http://localhost:5173**

---

## 🧠 Skill Prediction AI

The Skill Prediction model uses a **weighted linear regression** approach combining signals from all three platforms:

```
Skill Score (0–100) =
  (totalSolved / 500)    × 30   ← LeetCode volume
  (hardSolved / 150)     × 20   ← difficulty
  (topicCoverage / 100)  × 15   ← breadth
  (solvingVelocity / 10) × 15   ← activity
  (cfRating / 2500)      × 10   ← CF contest performance
  (ccRating / 2500)      × 10   ← CC contest performance
```

**Predicted Rating** = `CF × 0.5 + CC × 0.2 + skillScore × 10`

**Growth Forecast**: uses Codeforces contest trend (avg delta per contest). Falls back to LeetCode activity growth `(totalSolved/200 + hardSolved/40 + velocity)` if no contest history exists — preventing flat predictions.

---

## 📊 Analytics Metrics

| Metric                  | Formula                                                         |
| ----------------------- | --------------------------------------------------------------- |
| **Solving Velocity**    | Avg problems solved per active day (last 30 days)               |
| **Topic Coverage**      | % of 12 core DSA topics practiced at mastery ≥ 40%              |
| **Interview Readiness** | Weighted score: hard ratio + topic coverage + velocity + streak |
| **Contest Trend**       | Avg rating delta across last 5 rated contests                   |

---

## 🔌 API Endpoints

| Method | Route                             | Description             |
| ------ | --------------------------------- | ----------------------- |
| POST   | `/api/auth/register`              | Create account          |
| POST   | `/api/auth/login`                 | Login, returns JWT      |
| GET    | `/api/platforms`                  | Get linked platforms    |
| POST   | `/api/platforms/:platform`        | Link a platform         |
| DELETE | `/api/platforms/:platform`        | Unlink a platform       |
| POST   | `/api/stats/sync`                 | Sync all platform stats |
| GET    | `/api/analytics/dashboard`        | Full dashboard data     |
| GET    | `/api/analytics/skill-prediction` | Skill prediction AI     |
| GET    | `/api/analytics/heatmap`          | Activity heatmap data   |
| GET    | `/api/ai/insights`                | Gemini AI analysis      |
| GET    | `/api/rankings`                   | Global leaderboard      |

---

## 🌙 Theme System

Uses **CSS custom properties** with `darkMode: "class"` in Tailwind:

- Dark mode: `html.dark` — deep navy palette (`#0b1120`, `#0d1117`)
- Light mode: `html` (no `.dark`) — clean white/slate palette
- Theme saved to `localStorage`, applied before React renders (no flash)
- Toggle via animated pill switch in TopBar

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "feat: add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

---

## 📄 License

MIT License — see [LICENSE](LICENSE) for details.

---

<div align="center">
  Built with ❤️ for competitive programmers aiming for FAANG
</div>
