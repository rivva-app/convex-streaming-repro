const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// CRITICAL: This is required for Convex Agent to work in React Native
// This configuration is part of reproducing the streaming issue
config.resolver.unstable_enablePackageExports = true;

module.exports = config;
