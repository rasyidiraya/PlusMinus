const { getDefaultConfig } = require('expo/metro-config');

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Tambahkan support untuk ekstensi yang dipakai oleh library animasi Moti / Framer Motion
config.resolver.sourceExts.push('mjs', 'cjs');

// Tambahkan support agar file .lottie di-load sebagai asset
config.resolver.assetExts.push('lottie');

module.exports = config;
