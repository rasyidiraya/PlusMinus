/**
 * app/(tabs)/statistics.tsx — Statistik Keuangan (Profesional & Interaktif)
 * ──────────────────────────────────────────────────────────────────────────
 */

import React, { useCallback, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Pressable,
  Animated,
} from 'react-native';
import FloatingMascot from '@/components/floating-mascot';
import { useFocusEffect } from 'expo-router';
import { 
  ChartLineUp, 
  Tag, 
  ArrowDownLeft, 
  ArrowUpRight
} from 'phosphor-react-native';
import { statisticsAPI } from '@/services/api';
import { formatCurrency } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon } from '@/utils/icons';
import { Image } from 'expo-image';
import { useAuth } from '@/contexts/auth-context';

type MonthData = { month: string; totalPlus: number; totalMinus: number };
type CatData = { name: string; icon: string; total: number; count: number };

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];

// ─── Animated Bar Wrapper ───────────────────────────────
function AnimatedBar({ width, height, style }: any) {
  const animValue = useRef(new Animated.Value(0)).current;
  
  useEffect(() => {
    Animated.spring(animValue, { toValue: 1, friction: 6, tension: 40, useNativeDriver: false }).start();
  }, [width, height]);
  
  const animatedStyle = width !== undefined 
    ? { width: animValue.interpolate({ inputRange: [0, 1], outputRange: ['0%', width] }) }
    : { height: animValue.interpolate({ inputRange: [0, 1], outputRange: ['0%', height] }) };

  return <Animated.View style={[style, animatedStyle]} />;
}

export default function StatisticsScreen() {
  const { colors, isDark } = useTheme();
  const { logout } = useAuth();
  const [monthly, setMonthly] = useState<MonthData[]>([]);
  const [topCategories, setTopCategories] = useState<CatData[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<MonthData | null>(null);

  const fetchStats = useCallback(async () => {
    try {
      const res = await statisticsAPI.get(6);
      setMonthly(res.data.monthly || []);
      setTopCategories(res.data.topCategories || []);
      if (res.data.monthly?.length > 0) {
        setSelectedMonth(res.data.monthly[res.data.monthly.length - 1]);
      }
    } catch (error: any) {
      if (error.response?.status === 401) {
        logout();
      } else {
        console.error('Gagal load statistik:', error);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchStats(); }, [fetchStats]));

  const maxMonthly = Math.max(
    ...monthly.map((m) => Math.max(m.totalPlus, m.totalMinus)),
    1
  );
  const maxCategory = topCategories.length > 0 ? topCategories[0].total : 1;

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} showsVerticalScrollIndicator={false}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Statistik</Text>
        <Text style={[styles.headerSub, { color: colors.textSecondary }]}>6 bulan terakhir</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <ChartLineUp size={22} color={colors.primary} weight="duotone" />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Tren Bulanan</Text>
        </View>

        {selectedMonth && (
          <View style={[styles.detailTooltip, { backgroundColor: colors.background }]}>
            <View style={styles.tooltipItem}>
              <ArrowDownLeft size={14} color={colors.plus} weight="bold" />
              <Text style={[styles.tooltipValue, { color: colors.plus }]}>{formatCurrency(selectedMonth.totalPlus)}</Text>
            </View>
            <View style={styles.tooltipDivider} />
            <View style={styles.tooltipItem}>
              <ArrowUpRight size={14} color={colors.minus} weight="bold" />
              <Text style={[styles.tooltipValue, { color: colors.minus }]}>{formatCurrency(selectedMonth.totalMinus)}</Text>
            </View>
          </View>
        )}

        {monthly.length === 0 ? (
          <View style={styles.emptyCard}>
            <FloatingMascot width={120} height={120} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>Belum ada data bulanan</Text>
          </View>
        ) : (
          <View style={styles.chartContainer}>
            {monthly.map((m) => {
              const [year, mon] = m.month.split('-');
              const monthName = MONTH_NAMES[parseInt(mon) - 1] || mon;
              const plusHeight = (m.totalPlus / maxMonthly) * 100;
              const minusHeight = (m.totalMinus / maxMonthly) * 100;
              const isSelected = selectedMonth?.month === m.month;

              return (
                <Pressable key={m.month} style={styles.chartColumn} onPress={() => setSelectedMonth(m)}>
                  <View style={styles.chartBars}>
                    <AnimatedBar style={[styles.chartBar, { backgroundColor: colors.plus, opacity: isSelected ? 1 : 0.6 }]} height={`${Math.max(plusHeight, 4)}%`} />
                    <AnimatedBar style={[styles.chartBar, { backgroundColor: colors.minus, opacity: isSelected ? 1 : 0.6 }]} height={`${Math.max(minusHeight, 4)}%`} />
                  </View>
                  <Text style={[styles.chartLabel, { color: isSelected ? colors.primary : colors.textMuted, fontWeight: isSelected ? '800' : '600' }]}>{monthName}</Text>
                </Pressable>
              );
            })}
          </View>
        )}

        <View style={styles.legendRow}>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.plus }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>Masuk</Text>
          </View>
          <View style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: colors.minus }]} />
            <Text style={[styles.legendText, { color: colors.textSecondary }]}>Keluar</Text>
          </View>
        </View>
      </View>

      <View style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.cardHeader}>
          <Tag size={22} color={colors.primary} weight="duotone" />
          <Text style={[styles.cardTitle, { color: colors.textPrimary }]}>Top Pengeluaran</Text>
        </View>

        {topCategories.length === 0 ? (
          <View style={styles.emptyCard}>
            <FloatingMascot width={120} height={120} style={{ marginBottom: 12 }} />
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>Belum ada data pengeluaran</Text>
          </View>
        ) : (
          topCategories.slice(0, 7).map((cat, index) => {
            const barWidth = (cat.total / maxCategory) * 100;
            return (
              <View key={cat.name + index} style={styles.catItem}>
                <View style={styles.catHeader}>
                  <View style={styles.catLeft}>
                    <View style={[styles.catIconBg, { backgroundColor: colors.background }]}>
                      {getCategoryIcon(cat.name, colors.textPrimary, 18)}
                    </View>
                    <View>
                      <Text style={[styles.catName, { color: colors.textPrimary }]}>{cat.name}</Text>
                      <Text style={[styles.catCount, { color: colors.textMuted }]}>{cat.count} transaksi</Text>
                    </View>
                  </View>
                  <Text style={[styles.catAmount, { color: colors.textPrimary }]}>{formatCurrency(cat.total)}</Text>
                </View>
                <View style={[styles.catBarBg, { backgroundColor: colors.background }]}>
                  <AnimatedBar style={[styles.catBarFill, { backgroundColor: colors.minus, opacity: 1 - (index * 0.12) }]} width={`${barWidth}%`} />
                </View>
              </View>
            );
          })
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 16 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSub: { fontSize: 13, marginTop: 4 },
  card: { marginHorizontal: 20, marginBottom: 16, borderRadius: 24, padding: 20, borderWidth: 1 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 20 },
  cardTitle: { fontSize: 16, fontWeight: '700' },
  detailTooltip: { flexDirection: 'row', justifyContent: 'space-around', alignItems: 'center', padding: 12, borderRadius: 16, marginBottom: 20 },
  tooltipItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  tooltipValue: { fontSize: 14, fontWeight: '700' },
  tooltipDivider: { width: 1, height: 16, backgroundColor: 'rgba(150,150,150,0.2)' },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 140, gap: 8 },
  chartColumn: { flex: 1, alignItems: 'center' },
  chartBars: { flex: 1, width: '100%', flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 3 },
  chartBar: { width: '40%', borderRadius: 4, minHeight: 4 },
  chartLabel: { fontSize: 11, marginTop: 8 },
  legendRow: { flexDirection: 'row', justifyContent: 'center', gap: 24, marginTop: 24 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12 },
  catItem: { marginBottom: 18 },
  catHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
  catLeft: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  catIconBg: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  catName: { fontSize: 14, fontWeight: '600' },
  catCount: { fontSize: 11, marginTop: 2 },
  catAmount: { fontSize: 14, fontWeight: '700' },
  catBarBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginLeft: 50 },
  catBarFill: { height: '100%', borderRadius: 3 },
  emptyCard: { paddingVertical: 30, alignItems: 'center' },
  emptyText: { fontSize: 14 },
});
