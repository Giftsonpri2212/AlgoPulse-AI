const mongoose = require('mongoose');

const codeforcesStatsSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  username: String,

  rating: Number,
  maxRating: Number,
  rank: String,
  maxRank: String,

  problemsSolved: Number,
  problemsSolvedLastYear:  Number,
  problemsSolvedLastMonth: Number,
  currentStreak: Number,
  maxStreak:     Number,
  contestsCount: Number,

  submissionCalendar: {   // 'YYYY-MM-DD' → count (built from AC submission timestamps)
    type: Map,
    of: Number,
    default: {},
  },

  ratingHistory:[
    {
      contestId:    Number,
      contestName:  String,
      rating:       Number,
      ratingChange: Number,
      date:         Date,
    }
  ],

  lastUpdated: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('CodeforcesStats', codeforcesStatsSchema);
