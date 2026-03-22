const mongoose = require('mongoose');

const leetCodeStatsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  username: String,

  totalSolved: Number,
  easySolved: Number,
  mediumSolved: Number,
  hardSolved: Number,

  ranking: Number,

  submissionCalendar: {
    type: Map,
    of: Number,
    default: {},
  },
  totalActiveDays: { type: Number, default: 0 },
  streak:          { type: Number, default: 0 },

  tagCounts: {
    type: Map,
    of: Number,
    default: {},
  },

  // Contest stats
  contestRating:    { type: Number, default: 0 },
  contestRanking:   { type: Number, default: 0 },
  contestsAttended: { type: Number, default: 0 },
  contestTopPct:    { type: Number, default: null },
  contestBadge:     { type: String, default: null },
  contestHistory: [{
    title:          String,
    startTime:      Date,
    rating:         Number,
    ranking:        Number,
    problemsSolved: Number,
    totalProblems:  Number,
    trend:          String,
  }],

  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('LeetCodeStats', leetCodeStatsSchema);
