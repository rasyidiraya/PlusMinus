import { Platform } from 'react-native';

export type ThemeType = 'light' | 'dark';

export const LightTheme = {
  background: '#F3F4F6',    // Clean Grey
  surface: '#FFFFFF',       // Pure White
  surfaceElevated: '#F9FAFB',
  border: '#E5E7EB',
  primary: '#4F46E5',       // Indigo
  primaryLight: '#818CF8',
  primaryDark: '#4338CA',
  plus: '#10B981',          // Emerald Green
  plusBg: 'rgba(16, 185, 129, 0.12)',
  minus: '#EF4444',         // Red
  minusBg: 'rgba(239, 68, 68, 0.12)',
  textPrimary: '#111827',   // Slate Black
  textSecondary: '#6B7280', // Slate Grey
  textMuted: '#9CA3AF',
  white: '#FFFFFF',
  black: '#111827',
  danger: '#EF4444',
  warning: '#F59E0B',
  accent: '#F59E0B',
  shadow: '#64748B',
  overlay: 'rgba(17, 24, 39, 0.5)',
};

export const DarkTheme = {
  background: '#0F172A',     // Deep Slate Blue
  surface: '#1E293B',        // Slate 800
  surfaceElevated: '#334155', // Slate 700
  border: 'rgba(255, 255, 255, 0.08)',
  primary: '#6366F1',        // Light Indigo
  primaryLight: '#818CF8',
  primaryDark: '#4F46E5',
  plus: '#34D399',           // Pastel Emerald
  plusBg: 'rgba(52, 211, 153, 0.15)',
  minus: '#F87171',          // Coral Red
  minusBg: 'rgba(248, 113, 113, 0.15)',
  textPrimary: '#F9FAFB',    // Off-white
  textSecondary: '#9CA3AF',  // Slate 400
  textMuted: '#64748B',      // Slate 500
  white: '#FFFFFF',
  black: '#000000',
  danger: '#F87171',
  warning: '#F59E0B',
  accent: '#F59E0B',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.7)',
};

export const AppColors = LightTheme;

/** Format Rupiah */
export const formatCurrency = (value: number | string) => {
  const amount = typeof value === 'string' ? parseFloat(value) : value;
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
  }).format(amount || 0);
};

/** Format Tanggal */
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

// --- DUMMY EXPORTS UNTUK MENGHINDARI ERROR BUNDLER DARI EXPO TEMPLATE ---
export const Colors = {
  light: { text: '#000', background: '#fff', tint: '#2f95dc', tabIconDefault: '#ccc', tabIconSelected: '#2f95dc', icon: '#000' },
  dark: { text: '#fff', background: '#000', tint: '#fff', tabIconDefault: '#ccc', tabIconSelected: '#fff', icon: '#fff' },
};

export const Fonts = {
  rounded: 'System',
  mono: 'System',
};
