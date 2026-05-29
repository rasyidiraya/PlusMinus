/**
 * app/(tabs)/explore.tsx
 * ──────────────────────
 * Placeholder — hidden from tab bar.
 * File ini perlu ada agar Expo Router tidak error,
 * tapi tidak ditampilkan di navigasi.
 */

import { Redirect } from 'expo-router';

export default function ExploreScreen() {
  return <Redirect href="/(tabs)" />;
}
