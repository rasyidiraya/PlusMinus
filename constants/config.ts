/**
 * constants/config.ts — Centralized App Configuration
 * ────────────────────────────────────────────────────
 * Semua konfigurasi yang bisa berubah per environment ada di sini.
 * Tidak ada lagi hardcoded values tersebar di banyak file.
 */

// ─── API Configuration ──────────────────────────────────────────
// IP lokal komputer — HP & laptop harus di WiFi yang sama
export const API_BASE_URL = 'http://192.168.100.3:3000';

// ─── Google OAuth ────────────────────────────────────────────────
export const GOOGLE_WEB_CLIENT_ID = '261687263607-flcc958pjjk71pv5t3j0f2qjlsdj4dum.apps.googleusercontent.com';

// ─── App Info ────────────────────────────────────────────────────
export const APP_VERSION = '1.0.0';
export const APP_NAME = 'PlusMinus';
export const APP_TAGLINE = 'Meowney Tracker';
