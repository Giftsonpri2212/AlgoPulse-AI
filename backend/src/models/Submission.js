const mongoose = require('mongoose');

const submissionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  platform: { type: String, enum: ['leetcode', 'codeforces', 'codechef'], required: true },
  problemName: { type: String, default: '' },
  difficulty: { type: String, enum: ['Easy', 'Medium', 'Hard', 'Unknown'], default: 'Unknown' },
  topicTags: [{ type: String }],
  status: { type: String, enum: ['Accepted', 'Wrong Answer', 'TLE', 'Other'], default: 'Accepted' },
  timestamp: { type: Date, default: Date.now, index: true },
});

submissionSchema.index({ user: 1, timestamp: -1 });
submissionSchema.index({ user: 1, platform: 1 });

module.exports = mongoose.model('Submission', submissionSchema);
