const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');
const fs = require('fs');

const config = getDefaultConfig(__dirname);

// Add resolver configuration to handle Three.js loader imports
// These loaders are not available in newer Three.js versions, so we stub them
const threeLoaderPaths = [
  'three/examples/js/loaders/BinaryLoader',
  'three/examples/js/loaders/STLLoader',
  'three/examples/js/loaders/PCDLoader',
  'three/examples/js/loaders/VTKLoader',
  'three/examples/js/loaders/BabylonLoader',
  'three/examples/js/loaders/AssimpLoader',
  'three/examples/js/loaders/TDSLoader',
  'three/examples/js/loaders/BVHLoader',
  'three/examples/js/loaders/PLYLoader',
  'three/examples/js/loaders/ColladaLoader',
  'three/examples/js/loaders/XLoader',
  'three/examples/js/loaders/OBJLoader',
];

// Store the default resolveRequest
const defaultResolver = config.resolver.resolveRequest;

// Map old Three.js loader paths to stub modules
config.resolver = {
  ...config.resolver,
  extraNodeModules: {
    ...config.resolver.extraNodeModules,
    ...threeLoaderPaths.reduce((acc, loaderPath) => {
      acc[loaderPath] = path.resolve(__dirname, 'stubs', 'three-loader-stub.js');
      return acc;
    }, {}),
    // Fix for fbjs/lib/performanceNow
    'fbjs/lib/performanceNow': path.resolve(__dirname, 'stubs', 'fbjs-performanceNow-stub.js'),
  },
  resolveRequest: (context, moduleName, platform) => {
    // Check if this is one of the problematic Three.js loader paths
    if (threeLoaderPaths.includes(moduleName)) {
      return {
        type: 'sourceFile',
        filePath: path.resolve(__dirname, 'stubs', 'three-loader-stub.js'),
      };
    }

    // Fix for fbjs/lib/performanceNow resolution
    if (moduleName === 'fbjs/lib/performanceNow') {
      const fbjsPath = path.resolve(__dirname, 'node_modules', 'fbjs', 'lib', 'performanceNow.js');
      if (fs.existsSync(fbjsPath)) {
        return {
          type: 'sourceFile',
          filePath: fbjsPath,
        };
      }
    }

    // Use default resolution for other modules
    if (defaultResolver) {
      return defaultResolver(context, moduleName, platform);
    }
    // Fallback to default resolution
    return context.resolveRequest(context, moduleName, platform);
  },
};

module.exports = config;

