/**
 * app/(auth)/_layout.tsx
 * ──────────────────────
 * Layout untuk halaman-halaman autentikasi (Login & Register).
 * Menggunakan Stack Navigator tanpa header.
 */

import { Stack } from 'expo-router';
import { AppColors } from '@/constants/theme';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: AppColors.background },
        animation: 'fade',
      }}
    >
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
