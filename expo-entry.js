// Load polyfill patch FIRST
require('./patch-metro-config');

// Now require the Expo CLI
require('expo/bin/cli');
