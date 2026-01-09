// Patch Array.prototype with ES2023 methods before Metro loads
// This must run before any Metro/Expo code is loaded
require('./polyfill-array-methods');

// Now start Expo with all arguments
const { spawn } = require('child_process');
const args = process.argv.slice(2);
const expoProcess = spawn('npx', ['expo', ...args], {
  stdio: 'inherit',
  shell: true
});

expoProcess.on('exit', (code) => {
  process.exit(code || 0);
});

