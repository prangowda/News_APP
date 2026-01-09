// Patch Array.prototype BEFORE any modules are loaded
// This must run at the very start of the Node.js process

if (!Array.prototype.toReversed) {
  Array.prototype.toReversed = function() {
    return [...this].reverse();
  };
}

if (!Array.prototype.toSorted) {
  Array.prototype.toSorted = function(compareFn) {
    return [...this].sort(compareFn);
  };
}

if (!Array.prototype.toSpliced) {
  Array.prototype.toSpliced = function(start, deleteCount, ...items) {
    const newArray = [...this];
    newArray.splice(start, deleteCount, ...items);
    return newArray;
  };
}

if (!Array.prototype.with) {
  Array.prototype.with = function(index, value) {
    const newArray = [...this];
    newArray[index] = value;
    return newArray;
  };
}

// Use require hook to patch metro-config when it loads
const Module = require('module');
const originalRequire = Module.prototype.require;

Module.prototype.require = function(id) {
  const result = originalRequire.apply(this, arguments);
  
  // Patch metro-config's loadConfig when it's first required
  if (id.includes('metro-config') && result && result.loadConfig) {
    const originalLoadConfig = result.loadConfig;
    result.loadConfig = function(...args) {
      // Ensure polyfills are in place
      if (!Array.prototype.toReversed) {
        Array.prototype.toReversed = function() {
          return [...this].reverse();
        };
      }
      return originalLoadConfig.apply(this, args);
    };
  }
  
  return result;
};
