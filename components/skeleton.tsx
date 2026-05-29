/**
 * components/skeleton.tsx — Skeleton Loader Shimmer
 * ──────────────────────────────────────────────────
 * Premium shimmer placeholders with pulse animation.
 */

import React, { useEffect, useRef } from 'react';
import { View, StyleSheet, Animated, Dimensions } from 'react-native';
import { useTheme } from '@/contexts/theme-context';

const { width: SCREEN_WIDTH } = Dimensions.get('window');

/** Individual shimmer bone */
function ShimmerBone({ width, height, borderRadius = 8, style }: {
  width: number | string;
  height: number;
  borderRadius?: number;
  style?: any;
}) {
  const { colors } = useTheme();
  const pulse = useRef(new Animated.Value(0.4)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 800, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0.4, duration: 800, useNativeDriver: true }),
      ])
    );
    animation.start();
    return () => animation.stop();
  }, []);

  return (
    <Animated.View 
      style={[
        { width, height, borderRadius, backgroundColor: colors.shimmerBase, opacity: pulse }, 
        style
      ]} 
    />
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
          <ShimmerBone width={46} height={46} borderRadius={16} />
          <View>
            <ShimmerBone width={60} height={12} borderRadius={4} />
            <ShimmerBone width={120} height={18} borderRadius={6} style={{ marginTop: 6 }} />
          </View>
        </View>
        <ShimmerBone width={42} height={42} borderRadius={14} />
      </View>

      {/* Balance Card */}
      <ShimmerBone width="100%" height={190} borderRadius={24} style={{ marginBottom: 22 }} />

      {/* Quick Actions */}
      <View style={skeletonStyles.actionsRow}>
        {[1, 2, 3, 4].map((i) => (
          <View key={i} style={{ alignItems: 'center', gap: 8 }}>
            <ShimmerBone width={52} height={52} borderRadius={18} />
            <ShimmerBone width={40} height={10} borderRadius={4} />
          </View>
        ))}
      </View>

      {/* Chart Card */}
      <ShimmerBone width="100%" height={180} borderRadius={22} style={{ marginBottom: 24 }} />

      {/* Section Title */}
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 14 }}>
        <ShimmerBone width={140} height={16} borderRadius={6} />
        <ShimmerBone width={70} height={14} borderRadius={4} />
      </View>

      {/* Transaction List */}
      <ShimmerBone width="100%" height={200} borderRadius={20} />
    </View>
  );
}

const skeletonStyles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 56 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  actionsRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24, paddingHorizontal: 10 },
});
