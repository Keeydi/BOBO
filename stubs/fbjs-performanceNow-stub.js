/**
 * Stub for fbjs/lib/performanceNow
 * This provides the performanceNow function that react-native-console-time-polyfill needs
 */

'use strict';

// Use native performance.now() if available, otherwise fallback to Date.now()
const performanceNow = (() => {
  if (typeof performance !== 'undefined' && performance.now) {
    return performance.now.bind(performance);
  }
  
  const loadTime = Date.now();
  return () => Date.now() - loadTime;
})();

module.exports = performanceNow;

