const express = require('express');
const cors = require('cors');

const authRoutes      = require('./routes/authRoutes');
const platformRoutes  = require('./routes/platformRoutes');
const statsRoutes     = require('./routes/statsRoutes');
const rankingRoutes   = require('./routes/rankingRoutes');
const aiRoutes        = require('./routes/aiRoutes');
const analyticsRoutes = require('./routes/analyticsRoutes');
const leetcodeRoutes  = require('./routes/leetcodeRoutes');

const app = express();

app.use(cors({ origin: '*', credentials: true }));
app.use(express.json());

app.use('/api/auth',      authRoutes);
app.use('/api/platforms', platformRoutes);
app.use('/api/stats',     statsRoutes);
app.use('/api/ranking',   rankingRoutes);
app.use('/api/ai',        aiRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/leetcode',  leetcodeRoutes);

module.exports = app;
