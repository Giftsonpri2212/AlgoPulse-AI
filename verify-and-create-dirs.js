const fs = require('fs');
const path = require('path');

const dirs = [
  'C:/Users/TabuPS/TabTracker/backend/src/metrics',
  'C:/Users/TabuPS/TabTracker/backend/src/adapters',
  'C:/Users/TabuPS/TabTracker/backend/src/insights',
  'C:/Users/TabuPS/TabTracker/backend/src/engine'
];

// Create directories
dirs.forEach(dir => {
  try {
    fs.mkdirSync(dir, { recursive: true });
    console.log(`✓ Created: ${dir}`);
  } catch (err) {
    console.log(`✗ Failed to create ${dir}: ${err.message}`);
  }
});

// Verify they exist
console.log('\n--- Verifying Directories ---');
const srcPath = 'C:/Users/TabuPS/TabTracker/backend/src';
const contents = fs.readdirSync(srcPath);
console.log(`Contents of ${srcPath}:`);
contents.forEach(item => {
  const fullPath = path.join(srcPath, item);
  const stats = fs.statSync(fullPath);
  const type = stats.isDirectory() ? '[DIR]' : '[FILE]';
  console.log(`  ${type} ${item}`);
});
