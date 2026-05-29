/**
 * app/_layout.tsx
 * ────────────────
 * ROOT LAYOUT — Entry point navigasi.
 *
 * Alur:
 * 1. Tahan native splash screen (SplashScreen.preventAutoHideAsync)
 * 2. Tampilkan animasi splash: Plus (+) hijau & Minus (-) merah → merge → logo
 * 3. Setelah animasi selesai, cek auth:
 *    - Belum login → redirect ke (auth)/login
 *    - Sudah login → redirect ke (tabs)
 */

import { useEffect, useState } from 'react';
import { Stack, useRouter, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider, useAuth } from '@/contexts/auth-context';
import { AlertProvider } from '@/contexts/alert-context';
import { ThemeProvider, useTheme } from '@/contexts/theme-context';
import SplashAnimation from '@/components/splash-animation';

// ─── Prevent native splash from auto-hiding ───────────
SplashScreen.preventAutoHideAsync();

// Root layout membungkus semuanya dengan Providers
export default function RootLayout() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <ThemeProvider>
        <AlertProvider>
          <AuthProvider>
            <RootLayoutNav />
          </AuthProvider>
        </AlertProvider>
      </ThemeProvider>
    </GestureHandlerRootView>
  );
}

// Komponen navigasi dengan splash animation + auth check
function RootLayoutNav() {
  const { user, isLoading } = useAuth();
  const { colors, isDark } = useTheme();
  const segments = useSegments();
  const router = useRouter();

  // Splash animation state
  const [splashDone, setSplashDone] = useState(false);
  const [appReady, setAppReady] = useState(false);

  // Step 1: Wait for auth to finish loading, then mark app ready
  useEffect(() => {
    if (!isLoading) {
      setAppReady(true);
    }
  }, [isLoading]);

  // Step 2: Hide the native splash screen immediately because we are showing our custom SplashAnimation
  useEffect(() => {
    SplashScreen.hideAsync().catch(() => { });
  }, []);

  // Step 3: Handle auth redirects (only after splash is done)
  useEffect(() => {
    if (!splashDone || !appReady) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inTabsGroup = segments[0] === '(tabs)';
    const isWelcome = (segments.length as number) === 0;

    if (!user) {
      // Tidak login: kalau masih di tabs → paksa ke login
      if (inTabsGroup || (!inAuthGroup && !isWelcome)) {
        router.replace('/(auth)/login');
      }
    } else {
      // Sudah login: kalau di auth/welcome → paksa ke tabs
      if (inAuthGroup || isWelcome) {
        router.replace('/(tabs)');
      }
    }
  }, [user, splashDone, appReady, segments]);

  // ─── Show Splash Animation ─────────────────────────────
  if (!splashDone) {
    return (
      <View style={{ flex: 1, backgroundColor: '#040B0B' }}>
        <SplashAnimation
          onAnimationFinish={() => setSplashDone(true)}
        />
      </View>
    );
  }

  // ─── Show loading while auth resolves (after splash) ───
  if (!appReady) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.background }} />
    );
  }

  // ─── Main App Navigation ───────────────────────────────
  return (
    <>
      <Stack screenOptions={{ headerShown: false }}>
        {/* Welcome Screen */}
        <Stack.Screen name="index" />

        {/* Auth screens (Login & Register) */}
        <Stack.Screen name="(auth)" />

        {/* Main app screens (Dashboard, History, etc.) */}
        <Stack.Screen name="(tabs)" />

        {/* Add transaction modal — muncul dari bawah */}
        <Stack.Screen
          name="add-transaction"
          options={{
            presentation: 'modal',
            animation: 'slide_from_bottom',
          }}
        />
      </Stack>
      <StatusBar style="light" />
    </>
  );
}

