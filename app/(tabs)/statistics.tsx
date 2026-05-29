/**
 * app/(tabs)/statistics.tsx — Statistik (Bubble Chart Design)
 * ────────────────────────────────────────────────────────────
 * Desain bubble chart + functional period tabs (Hari/Minggu/Bulan/Tahun).
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  StatusBar,
  Animated,
  Dimensions,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { statisticsAPI } from '@/services/api';
import { formatCurrency } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon, getCategoryColor } from '@/utils/icons';
import { useAuth } from '@/contexts/auth-context';
import FloatingMascot from '@/components/floating-mascot';

const { width: SCREEN_W } = Dimensions.get('window');

const FALLBACK_COLORS = ['#EF5350', '#FF9800', '#AB47BC', '#29B6F6', '#66BB6A', '#EC407A', '#FFA726'];

const PERIODS = [
  { label: 'Hari', key: 'day' },
  { label: 'Minggu', key: 'week' },
  { label: 'Bulan', key: 'month' },
  { label: 'Tahun', key: 'year' },
];

/* ─── Animated Bubble ───────────────────────────────────── */
function AnimatedBubble({ x, y, radius, color, icon, delay, index }: any) {
  const scale = useRef(new Animated.Value(0)).current;
  const float = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    scale.setValue(0);
    Animated.spring(scale, {
      toValue: 1,
      delay: delay,
      friction: 5,
      tension: 60,
      useNativeDriver: true,
    }).start();

    Animated.loop(
      Animated.sequence([
        Animated.timing(float, { toValue: 1, duration: 2000 + index * 400, useNativeDriver: true }),
        Animated.timing(float, { toValue: 0, duration: 2000 + index * 400, useNativeDriver: true }),
      ])
    ).start();
  }, [x, y, radius]);

  const translateY = float.interpolate({
    inputRange: [0, 1],
    outputRange: [0, -6 - index * 1.5],
  });

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: '50%',
        top: '50%',
        marginLeft: x - radius,
        marginTop: y - radius,
        width: radius * 2,
        height: radius * 2,
        borderRadius: radius,
        backgroundColor: color,
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 10 - index,
        transform: [{ scale }, { translateY }],
        shadowColor: color,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.35,
        shadowRadius: 8,
        elevation: 5,
      }}
    >
      {icon}
    </Animated.View>
  );
}

export default function StatisticsScreen() {
  const { colors, isDark } = useTheme();
  const { logout } = useAuth();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activePeriod, setActivePeriod] = useState('month');

  const fetchStats = useCallback(async (period: string) => {
    try {
      setLoading(true);
      const months = period === 'year' ? 12 : 6;
      const res = await statisticsAPI.get(months, period);
      setData(res.data);
    } catch (error: any) {
      if (error.response?.status === 401) logout();
      else console.error('Gagal load statistik:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  // Fetch on focus
  useFocusEffect(useCallback(() => { fetchStats(activePeriod); }, [activePeriod]));

  // When period changes, re-fetch
  const handlePeriodChange = (key: string) => {
    if (key === activePeriod) return;
    setActivePeriod(key);
  };

  const topCategories = data?.topCategories || [];
  const totalExpense = topCategories.reduce(
    (s: number, c: any) => s + parseFloat(c.total), 0
  );

  // Period label for display
  const periodLabel = PERIODS.find(p => p.key === activePeriod)?.label || 'Bulan';

  /* ─── Bubble positions ─── */
  const renderBubbles = () => {
    if (loading) {
      return (
        <View style={styles.emptyBubbles}>
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      );
    }

    if (topCategories.length === 0) {
      return (
        <View style={styles.emptyBubbles}>
          <FloatingMascot width={140} height={140} />
          <Text style={[styles.emptyText, { color: colors.textMuted }]}>
            Belum ada data pengeluaran
          </Text>
        </View>
      );
    }

    const sorted = [...topCategories].sort((a, b) => b.total - a.total);
    const maxVal = sorted[0].total;
    const maxR = Math.min(SCREEN_W * 0.15, 65);
    const minR = 22;

    const positions = [
      { x: 0, y: 0 },
      { x: -85, y: -30 },
      { x: 80, y: -40 },
      { x: -70, y: 55 },
      { x: 75, y: 50 },
      { x: 0, y: -75 },
      { x: -15, y: 80 },
    ];

    return sorted.slice(0, 7).map((cat, i) => {
      const ratio = Math.sqrt(cat.total / maxVal);
      const radius = Math.max(minR, maxR * ratio);
      const pos = positions[i] || { x: 0, y: 0 };

      const color = getCategoryColor(cat.name, i);

      return (
        <AnimatedBubble
          key={cat.name + i + activePeriod}
          x={pos.x}
          y={pos.y}
          radius={radius}
          color={color}
          icon={getCategoryIcon(cat.name, '#FFFFFF', Math.max(18, radius * 0.6))}
          delay={i * 100}
          index={i}
        />
      );
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* ─── Period Tabs ─── */}
        <View style={[styles.periodBar, { backgroundColor: colors.surface }]}>
          {PERIODS.map((p) => {
            const active = p.key === activePeriod;
            return (
              <TouchableOpacity
                key={p.key}
                style={[
                  styles.periodTab,
                  active && [styles.periodTabActive, { backgroundColor: colors.textPrimary }],
                ]}
                onPress={() => handlePeriodChange(p.key)}
                activeOpacity={0.7}
              >
                <Text
                  style={[
                    styles.periodText,
                    { color: active ? colors.background : colors.textMuted },
                    active && { fontWeight: '700' },
                  ]}
                >
                  {p.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* ─── Bubble Chart Area ─── */}
        <View style={styles.bubbleArea}>
          {renderBubbles()}
        </View>

        {/* ─── Total ─── */}
        <View style={styles.totalSection}>
          <Text style={[styles.totalLabel, { color: colors.textSecondary }]}>
            Total pengeluaran ({periodLabel.toLowerCase()})
          </Text>
          <Text style={[styles.totalAmount, { color: colors.textPrimary }]}>
            {loading ? '...' : formatCurrency(totalExpense)}
          </Text>
        </View>

        {/* ─── Category Cost List ─── */}
        <View style={[styles.listCard, { backgroundColor: colors.surface }]}>
          <Text style={[styles.listTitle, { color: colors.textPrimary }]}>
            Total biaya
          </Text>

          {loading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 20 }} />
          ) : topCategories.length === 0 ? (
            <Text style={[styles.noDataText, { color: colors.textMuted }]}>
              Belum ada data
            </Text>
          ) : (
            topCategories.map((cat: any, i: number) => (
              <View
                key={cat.name + i}
                style={[
                  styles.costRow,
                  i < topCategories.length - 1 && {
                    borderBottomWidth: StyleSheet.hairlineWidth,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.costLeft}>
                  <View
                    style={[
                      styles.costDot,
                      { backgroundColor: getCategoryColor(cat.name, i) },
                    ]}
                  >
                    {getCategoryIcon(cat.name, '#FFF', 16)}
                  </View>
                  <Text style={[styles.costName, { color: colors.textPrimary }]}>
                    {cat.name}
                  </Text>
                </View>
                <Text style={[styles.costAmount, { color: colors.textPrimary }]}>
                  {formatCurrency(cat.total)}
                </Text>
              </View>
            ))
          )}
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    width: '100%',
    maxWidth: 500,
    alignSelf: 'center',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingTop: 60,
  },

  /* Period Tabs */
  periodBar: {
    flexDirection: 'row',
    marginHorizontal: 20,
    borderRadius: 14,
    padding: 4,
  },
  periodTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 11,
  },
  periodTabActive: {
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  periodText: {
    fontSize: 14,
    fontWeight: '500',
  },

  /* Bubble Area */
  bubbleArea: {
    height: 280,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    marginBottom: 10,
  },
  emptyBubbles: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontSize: 14,
    marginTop: 12,
    fontWeight: '500',
  },

  /* Total */
  totalSection: {
    paddingHorizontal: 24,
    marginBottom: 24,
  },
  totalLabel: {
    fontSize: 14,
    fontWeight: '500',
    marginBottom: 4,
  },
  totalAmount: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -0.5,
  },

  /* Cost List */
  listCard: {
    marginHorizontal: 20,
    borderRadius: 24,
    padding: 22,
  },
  listTitle: {
    fontSize: 17,
    fontWeight: '700',
    marginBottom: 18,
  },
  noDataText: {
    textAlign: 'center',
    paddingVertical: 20,
    fontSize: 14,
  },
  costRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
  },
  costLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  costDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  costName: {
    fontSize: 15,
    fontWeight: '600',
  },
  costAmount: {
    fontSize: 15,
    fontWeight: '700',
  },
});
