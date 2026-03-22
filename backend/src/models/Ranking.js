const mongoose = require('mongoose');

const rankingSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    unique: true
  },

  leetcodeScore: { type: Number, default: 0 },
  codeforcesScore: { type: Number, default: 0 },
  codechefScore: { type: Number, default: 0 },

  totalScore: { type: Number, default: 0 },
  rank: Number,

  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Ranking', rankingSchema);
