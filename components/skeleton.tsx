/**
 * components/skeleton.tsx — Skeleton Loader Shimmer
 * ──────────────────────────────────────────────────
 * Replaces boring spinners with elegant shimmer placeholders.
 * Uses React Native Animated API for smooth 60fps shimmer.
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { useTheme } from '@/contexts/theme-context';
import { LinearGradient } from 'react-native-svg';
import { SvgXml } from 'react-native-svg';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Individual shimmer bone */
function ShimmerBone({ width, height, borderRadius = 8, style }: {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: any;
}) {
  const { colors, isDark } = useTheme();
  const shimmer = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.timing(shimmer, {
        toValue: 1,
        duration: 1200,
        useNativeDriver: true,
      })
    );
    animation.start();
    return () => animation.stop();
  }, []);

  const translateX = shimmer.interpolate({
    inputRange: [0, 1],
    outputRange: [-SCREEN_WIDTH, SCREEN_WIDTH],
  });

  const baseColor = isDark ? '#1E293B' : '#E5E7EB';
  const shimmerColor = isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.6)';

  return (
    <View style={[{ width, height, borderRadius, backgroundColor: baseColor, overflow: 'hidden' }, style]}>
      <Animated.View
        style={{
          width: '100%',
          height: '100%',
          transform: [{ translateX }],
        }}
      >
        <View style={{
          width: '50%',
          height: '100%',
          backgroundColor: shimmerColor,
          opacity: 0.5,
        }} />
      </Animated.View>
    </View>
  );
}

/** Dashboard Skeleton — Mimics the real layout structure */
export function DashboardSkeleton() {
  const { colors } = useTheme();

  return (
    <View style={[skeletonStyles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={skeletonStyles.header}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <ShimmerBone width={44} height={44} borderRadius={12} />
          <View>
            <ShimmerBone width={140} height={18} borderRadius={6} />
            <ShimmerBone width={100} height={12} borderRadius={4} style={{ marginTop: 6 }} />
          </View>
        </View>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <ShimmerBone width={44} height={44} borderRadius={14} />
          <ShimmerBone width={44} height={44} borderRadius={14} />
        </View>
      </View>

      {/* Balance Card */}
      <ShimmerBone width="100%" height={210} borderRadius={28} style={{ marginBottom: 20 }} />

      {/* Summary Row */}
      <View style={skeletonStyles.summaryRow}>
        <ShimmerBone width="48%" height={110} borderRadius={20} />
        <ShimmerBone width="48%" height={110} borderRadius={20} />
      </View>

      {/* Chart Card */}
      <ShimmerBone width="100%" height={180} borderRadius={24} style={{ marginTop: 20 }} />

      {/* Recent Transactions */}
      <View style={{ marginTop: 24 }}>
        <ShimmerBone width={80} height={18} borderRadius={6} />
        <View style={{ marginTop: 16, gap: 8 }}>
          {[1, 2, 3].map((i) => (
            <View key={i} style={skeletonStyles.txRow}>
              <ShimmerBone width={44} height={44} borderRadius={13} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <ShimmerBone width="60%" height={14} borderRadius={4} />
                <ShimmerBone width="40%" height={11} borderRadius={4} style={{ marginTop: 6 }} />
              </View>
              <ShimmerBone width={80} height={14} borderRadius={4} />
            </View>
          ))}
        </View>
      </View>
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
  txRow: { flexDirection: 'row', alignItems: 'center', padding: 14, borderRadius: 14 },
});
