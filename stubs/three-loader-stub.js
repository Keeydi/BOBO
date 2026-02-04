// Stub module for Three.js loaders that are not used in this project
// This prevents import errors from expo-three trying to load deprecated Three.js loader paths

// Export a stub class that can be instantiated but does nothing
class LoaderStub {
  constructor() {}
  setPath() {}
  parse() {}
  load() {}
}

module.exports = LoaderStub;
module.exports.default = LoaderStub;

