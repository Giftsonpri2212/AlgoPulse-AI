const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true
  },

  password: {
    type: String,
    required: true
  },

  platforms: {
    leetcode: { type: String },
    codeforces: { type: String },
    codechef: { type: String },
    hackerrank: { type: String },
    code360: { type: String }
  },

  college: { type: String, default: '' },

  ranking: {
    previousScore: { type: Number, default: 0 },
    currentScore: { type: Number, default: 0 },
    updatedAt: { type: Date, default: null },
  },

  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('User', userSchema);
