const mongoose = require('mongoose');

const codechefSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  username: String,

  rating:         Number,
  highestRating:  Number,
  stars:          String,
  problemsSolved: Number,
  globalRank:     Number,
  countryRank:    Number,
  contestsCount:  { type: Number, default: 0 },

  lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('CodeChefStats', codechefSchema);
