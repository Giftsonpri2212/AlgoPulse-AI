const fs = require('fs');
const path = require('path');

const dirs = [
  'C:/Users/TabuPS/TabTracker/backend/src/metrics',
  'C:/Users/TabuPS/TabTracker/backend/src/adapters',
  'C:/Users/TabuPS/TabTracker/backend/src/insights',
  'C:/Users/TabuPS/TabTracker/backend/src/engine'
];

dirs.forEach(dir => {
  fs.mkdirSync(dir, { recursive: true });
});

console.log('All directories created successfully!');
