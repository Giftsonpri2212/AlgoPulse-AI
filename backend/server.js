require('dotenv').config();
const http = require('http');
const { Server } = require('socket.io');
const mongoose = require('mongoose');
const app = require('./src/app');
const cache = require('./src/services/cacheService');

const PORT = process.env.PORT || 5000;

const platformCron = require('./src/cron/platformCron');
const { updateRankings } = require('./src/services/rankingUpdater');

// Create HTTP server + Socket.io
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: '*', methods: ['GET', 'POST'] },
});

// Attach io to app so controllers can emit events
app.set('io', io);

io.on('connection', (socket) => {
  console.log(`🔌 Socket connected: ${socket.id}`);

  socket.on('join-user', (userId) => {
    socket.join(`user:${userId}`);
  });

  socket.on('disconnect', () => {
    console.log(`🔌 Socket disconnected: ${socket.id}`);
  });
});

async function startServer() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('✅ MongoDB connected successfully');

    // Init Redis (graceful fallback if unavailable)
    await cache.init();

    // Run ranking once on startup (bootstrap)
    await updateRankings();
    console.log('🏆 Initial rankings generated');

    // Start cron jobs
    platformCron();

    server.listen(PORT, () => {
      console.log(`🚀 AlgoPulse AI server running on port ${PORT}`);
    });

  } catch (error) {
    console.error('❌ Failed to start server:', error);
  }
}

startServer();
