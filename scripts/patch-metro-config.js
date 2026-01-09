// Script to patch metro and metro-config for Node.js 18 compatibility
const fs = require('fs');
const path = require('path');

const metroConfigPath = path.join(__dirname, '../node_modules/metro-config/src/loadConfig.js');
const metroParseBundlePath = path.join(__dirname, '../node_modules/metro/src/lib/parseBundleOptionsFromBundleRequestUrl.js');
const metroServerPath = path.join(__dirname, '../node_modules/metro/src/Server.js');

if (fs.existsSync(metroConfigPath)) {
  let content = fs.readFileSync(metroConfigPath, 'utf8');
  
  // Check if already patched
  if (content.includes('Polyfill for toReversed')) {
    console.log('metro-config already patched');
    return;
  }
  
  // Patch the mergeConfig function
  const originalMergeConfig = `function mergeConfig(base, ...configs) {
  let currentConfig = typeof base === "function" ? base() : base;
  const reversedConfigs = configs.toReversed();
  let next;
  while ((next = reversedConfigs.pop())) {
    const nextConfig = typeof next === "function" ? next(currentConfig) : next;
    if (nextConfig instanceof Promise) {
      return mergeConfigAsync(nextConfig, reversedConfigs.toReversed());
    }
    currentConfig = mergeConfigObjects(currentConfig, nextConfig);
  }
  return currentConfig;
}`;

  const patchedMergeConfig = `function mergeConfig(base, ...configs) {
  let currentConfig = typeof base === "function" ? base() : base;
  // Polyfill for toReversed() if not available (Node.js < 20)
  const reversedConfigs = (Array.prototype.toReversed ? configs.toReversed() : [...configs].reverse());
  let next;
  while ((next = reversedConfigs.pop())) {
    const nextConfig = typeof next === "function" ? next(currentConfig) : next;
    if (nextConfig instanceof Promise) {
      const reversedForAsync = (Array.prototype.toReversed ? configs.toReversed() : [...configs].reverse());
      return mergeConfigAsync(nextConfig, reversedForAsync);
    }
    currentConfig = mergeConfigObjects(currentConfig, nextConfig);
  }
  return currentConfig;
}`;

  if (content.includes('const reversedConfigs = configs.toReversed()')) {
    content = content.replace(
      /const reversedConfigs = configs\.toReversed\(\);/g,
      '// Polyfill for toReversed() if not available (Node.js < 20)\n  const reversedConfigs = (Array.prototype.toReversed ? configs.toReversed() : [...configs].reverse());'
    );
    content = content.replace(
      /return mergeConfigAsync\(nextConfig, reversedConfigs\.toReversed\(\)\);/g,
      'const reversedForAsync = (Array.prototype.toReversed ? configs.toReversed() : [...configs].reverse());\n      return mergeConfigAsync(nextConfig, reversedForAsync);'
    );
    
    fs.writeFileSync(metroConfigPath, content, 'utf8');
    console.log('✓ Patched metro-config for Node.js 18 compatibility');
  } else {
    console.log('metro-config structure may have changed, manual patch may be needed');
  }
} else {
  console.log('metro-config not found, skipping patch');
}

// Patch URL.canParse() in parseBundleOptionsFromBundleRequestUrl.js
if (fs.existsSync(metroParseBundlePath)) {
  let content = fs.readFileSync(metroParseBundlePath, 'utf8');
  
  if (content.includes('Polyfill for URL.canParse')) {
    console.log('parseBundleOptionsFromBundleRequestUrl.js already patched');
  } else if (content.includes('URL.canParse(rawNonJscSafeUrlEncodedUrl')) {
    const polyfill = `// Polyfill for URL.canParse() (Node.js < 20.10.0)
if (!URL.canParse) {
  URL.canParse = function(url, base) {
    try {
      new URL(url, base);
      return true;
    } catch {
      return false;
    }
  };
}
`;
    // Insert polyfill before RESOLVE_BASE_URL
    content = content.replace(
      /const RESOLVE_BASE_URL = "resolve:\/\/";/,
      `const RESOLVE_BASE_URL = "resolve://";\n${polyfill}`
    );
    fs.writeFileSync(metroParseBundlePath, content, 'utf8');
    console.log('✓ Patched parseBundleOptionsFromBundleRequestUrl.js for Node.js 18 compatibility');
  }
} else {
  console.log('parseBundleOptionsFromBundleRequestUrl.js not found, skipping patch');
}

// Patch URL.canParse() in Server.js
if (fs.existsSync(metroServerPath)) {
  let content = fs.readFileSync(metroServerPath, 'utf8');
  
  if (content.includes('Polyfill for URL.canParse')) {
    console.log('Server.js already patched');
  } else if (content.includes('URL.canParse(req.url')) {
    const polyfill = `// Polyfill for URL.canParse() (Node.js < 20.10.0)
if (!URL.canParse) {
  URL.canParse = function(url, base) {
    try {
      new URL(url, base);
      return true;
    } catch {
      return false;
    }
  };
}
`;
    // Insert polyfill before _getRequireWildcardCache
    content = content.replace(
      /var _querystring = _interopRequireDefault\(require\("querystring"\)\);\nfunction _getRequireWildcardCache/,
      `var _querystring = _interopRequireDefault(require("querystring"));\n${polyfill}function _getRequireWildcardCache`
    );
    fs.writeFileSync(metroServerPath, content, 'utf8');
    console.log('✓ Patched Server.js for Node.js 18 compatibility');
  }
} else {
  console.log('Server.js not found, skipping patch');
}
