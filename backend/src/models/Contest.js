const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  platform: { type: String, enum: ['leetcode', 'codeforces', 'codechef'], required: true },
  contestName: { type: String, required: true },
  rank: { type: Number, default: null },
  ratingChange: { type: Number, default: 0 },
  newRating: { type: Number, default: 0 },
  date: { type: Date, default: Date.now, index: true },
});

contestSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Contest', contestSchema);
