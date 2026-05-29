import { Platform } from 'react-native';

export type ThemeType = 'light' | 'dark';

export const LightTheme = {
  background: '#F0F2F5',
  surface: '#FFFFFF',
  surfaceElevated: '#F7F8FA',
  surfaceCard: '#FFFFFF',
  border: '#E2E5EA',
  borderLight: 'rgba(0,0,0,0.04)',
  primary: '#0EA5A5',
  primaryLight: '#3ECFCF',
  primaryDark: '#0A7F7F',
  primaryGlow: 'rgba(14, 165, 165, 0.15)',
  plus: '#22C55E',
  plusBg: 'rgba(34, 197, 94, 0.10)',
  plusGlow: 'rgba(34, 197, 94, 0.20)',
  minus: '#EF4444',
  minusBg: 'rgba(239, 68, 68, 0.10)',
  minusGlow: 'rgba(239, 68, 68, 0.20)',
  textPrimary: '#111827',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  white: '#FFFFFF',
  black: '#111827',
  danger: '#EF4444',
  warning: '#F59E0B',
  accent: '#8B5CF6',
  accentGlow: 'rgba(139, 92, 246, 0.15)',
  shadow: '#64748B',
  overlay: 'rgba(17, 24, 39, 0.5)',
  shimmerBase: '#E5E7EB',
  shimmerHighlight: 'rgba(255,255,255,0.6)',
  gradientStart: '#0EA5A5',
  gradientEnd: '#06B6B6',
  cardShadow: 'rgba(0,0,0,0.08)',
};

export const DarkTheme = {
  background: '#040B0B',
  surface: '#0A1414',
  surfaceElevated: '#0F1E1E',
  surfaceCard: '#0D1A1A',
  border: 'rgba(255, 255, 255, 0.06)',
  borderLight: 'rgba(255, 255, 255, 0.03)',
  primary: '#00D1D1',
  primaryLight: '#4DFFFF',
  primaryDark: '#009999',
  primaryGlow: 'rgba(0, 209, 209, 0.12)',
  plus: '#00D1D1',
  plusBg: 'rgba(0, 209, 209, 0.08)',
  plusGlow: 'rgba(0, 209, 209, 0.20)',
  minus: '#FF5A5A',
  minusBg: 'rgba(255, 90, 90, 0.08)',
  minusGlow: 'rgba(255, 90, 90, 0.20)',
  textPrimary: '#F1F5F5',
  textSecondary: '#8AA3A3',
  textMuted: '#4A6363',
  white: '#FFFFFF',
  black: '#000000',
  danger: '#FF5A5A',
  warning: '#FFB74D',
  accent: '#00D1D1',
  accentGlow: 'rgba(0, 209, 209, 0.15)',
  shadow: '#000000',
  overlay: 'rgba(0, 0, 0, 0.85)',
  shimmerBase: '#0F1E1E',
  shimmerHighlight: 'rgba(255,255,255,0.03)',
  gradientStart: '#00D1D1',
  gradientEnd: '#009999',
  cardShadow: 'rgba(0,0,0,0.4)',
};

export const AppColors = DarkTheme;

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
  light: { text: '#000', background: '#fff', tint: '#0EA5A5', tabIconDefault: '#ccc', tabIconSelected: '#0EA5A5', icon: '#000' },
  dark: { text: '#fff', background: '#000', tint: '#00D1D1', tabIconDefault: '#ccc', tabIconSelected: '#00D1D1', icon: '#fff' },
};

export const Fonts = {
  rounded: 'System',
  mono: 'System',
};
