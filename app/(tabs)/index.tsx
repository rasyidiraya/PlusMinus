/**
 * app/(tabs)/index.tsx — DASHBOARD (Premium UX)
 * ───────────────────────────────────────────────
 * Features:
 *  • Skeleton Loader (shimmer) instead of spinner
 *  • Number Ticker on saldo
 *  • FAB rotation animation (+ → ×)
 *  • Scale animation on card press
 *  • Haptic feedback on interactions
 */

import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  ScrollView,
  Animated,
  Pressable,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/auth-context';
import { dashboardAPI } from '@/services/api';
import { formatCurrency } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import TransactionItem from '@/components/transaction-item';
import { DashboardSkeleton } from '@/components/skeleton';
import NumberTicker from '@/components/number-ticker';
import { getCategoryIcon } from '@/utils/icons';
import { 
  Plus,
  Moon, Sun, Wallet, 
  ArrowDownLeft, ArrowUpRight, SignOut 
} from 'phosphor-react-native';
import { SvgXml } from 'react-native-svg';
import AppLogo from '@/components/app-logo';
import { Image } from 'expo-image';
import FloatingMascot from '@/components/floating-mascot';

// ─── Animated Wrapper: Fade + Slide ─────────────────────
function FadeSlide({ delay = 0, from = 'bottom', children, style }: any) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translate = useRef(new Animated.Value(from === 'left' ? -30 : from === 'right' ? 30 : 25)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 500, useNativeDriver: true }),
        Animated.spring(translate, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  const translateProp = from === 'left' || from === 'right' ? { translateX: translate } : { translateY: translate };

  return (
    <Animated.View style={[style, { opacity, transform: [translateProp] }]}>
      {children}
    </Animated.View>
  );
}

// ─── Animated Wrapper: Scale In ─────────────────────────
function ScaleIn({ delay = 0, children, style }: any) {
  const scale = useRef(new Animated.Value(0.85)).current;
  const opacity = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.spring(scale, { toValue: 1, friction: 6, tension: 50, useNativeDriver: true }),
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ scale }] }]}>
      {children}
    </Animated.View>
  );
}

// ─── Pressable Card with Scale Feedback ─────────────────
function PressableCard({ children, style, onPress }: any) {
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(scale, { toValue: 0.97, friction: 8, tension: 100, useNativeDriver: true }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, friction: 5, tension: 40, useNativeDriver: true }).start();
  };

  return (
    <Pressable onPressIn={handlePressIn} onPressOut={handlePressOut} onPress={onPress}>
      <Animated.View style={[style, { transform: [{ scale }] }]}>
        {children}
      </Animated.View>
    </Pressable>
  );
}

// ═══════════════════════════════════════════════════════════
// DASHBOARD SCREEN
// ═══════════════════════════════════════════════════════════
export default function Dashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { colors, isDark, toggleTheme } = useTheme();
  
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // FAB rotation animation
  const fabRotation = useRef(new Animated.Value(0)).current;
  const fabRotateDeg = fabRotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '135deg'],
  });

  const fetchData = useCallback(async () => {
    try {
      const res = await dashboardAPI.get();
      setData(res.data);
    } catch (error: any) {
      if (error.response?.status === 401) {
        logout(); // Auto logout jika token invalid/expired
      } else {
        console.error('Fetch error:', error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const handleRefresh = () => {
    setRefreshing(true);
    fetchData();
  };

  const handleFabPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    // Rotate + to ×
    Animated.spring(fabRotation, { toValue: 1, friction: 6, tension: 80, useNativeDriver: true }).start();
    setTimeout(() => {
      router.push('/add-transaction');
      // Reset rotation after navigation
      setTimeout(() => {
        fabRotation.setValue(0);
      }, 300);
    }, 150);
  };

  const recentHistory = (data?.history || []).slice(0, 5);
  const weeklyData = data?.weeklyExpense || [];
  const plusPercent = data?.totalPlus > 0 ? (data.totalPlus / (data.totalPlus + data.totalMinus)) * 100 : 0;

  // ─── Skeleton Loading State ─────────────────────────────
  if (loading && !refreshing) {
    return <DashboardSkeleton />;
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh}
            tintColor={colors.primary} colors={[colors.primary]}
            progressBackgroundColor={colors.surface} />
        }
      >
        {/* ─── Header ─── */}
        <FadeSlide delay={0} style={styles.header}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <View style={{ backgroundColor: colors.primary + '15', padding: 8, borderRadius: 12, borderWidth: 1, borderColor: colors.border }}>
              <AppLogo size={24} />
            </View>
            <View>
              <Text style={[styles.greeting, { color: colors.textPrimary }]}>Haloww, {user?.name ? user.name.split(' ')[0] : 'User'} 👋</Text>
              <Text style={[styles.subGreeting, { color: colors.textSecondary }]}>
                <Text style={{ color: colors.plus, textShadowColor: colors.plus, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6 }}>Plus</Text>
                <Text style={{ color: colors.minus, textShadowColor: colors.minus, textShadowOffset: { width: 0, height: 0 }, textShadowRadius: 6 }}>Minus</Text>
                <Text>: Meowney Tracker</Text>
              </Text>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            <TouchableOpacity onPress={() => { Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); toggleTheme(); }} style={[styles.headerBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
              {isDark ? <Sun size={22} color={colors.warning} weight="fill" /> : <Moon size={22} color={colors.primary} weight="fill" />}
            </TouchableOpacity>
            <TouchableOpacity onPress={logout} style={[styles.headerBtn, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
              <SignOut size={22} color={colors.textSecondary} weight="duotone" />
            </TouchableOpacity>
          </View>
        </FadeSlide>

        {/* ─── Balance Card (with Number Ticker) ─── */}
        <ScaleIn delay={100}>
          <PressableCard style={[styles.balanceCard, { backgroundColor: colors.primary }]}>
            <View style={styles.cardWatermark}>
              <Image source={require('@/assets/animasi/cat-maskot.svg')} style={{ width: 180, height: 180, opacity: 0.15 }} contentFit="contain" />
            </View>
            <View style={styles.balanceTop}>
              <View style={[styles.balanceBadge, { backgroundColor: 'rgba(255,255,255,0.2)' }]}>
                <Wallet size={18} color={colors.white} weight="duotone" />
                <Text style={styles.balanceBadgeText}>Total Saldo</Text>
              </View>
              <Text style={styles.balanceTxCount}>{data?.totalTransactions || 0} Tx</Text>
            </View>
            <View style={styles.balanceMain}>
              <NumberTicker
                value={data?.saldo || 0}
                duration={800}
                formatter={(val) => formatCurrency(val)}
                style={styles.balanceAmount}
                numberOfLines={1}
                adjustsFontSizeToFit
              />
            </View>
            <View style={styles.progressContainer}>
              <View style={[styles.progressBarBg, { backgroundColor: colors.minus + '40' }]}>
                <View style={[styles.progressBarFill, { width: `${Math.min(plusPercent, 100)}%`, backgroundColor: colors.plus }]} />
              </View>
              <View style={styles.progressLabels}>
                <View style={styles.progressLabelItem}>
                  <View style={[styles.progressDot, { backgroundColor: colors.plus }]} />
                  <Text style={styles.progressLabelText}>Masuk</Text>
                </View>
                <View style={styles.progressLabelItem}>
                  <View style={[styles.progressDot, { backgroundColor: colors.minus }]} />
                  <Text style={styles.progressLabelText}>Keluar</Text>
                </View>
              </View>
            </View>
          </PressableCard>
        </ScaleIn>

        {/* ─── Summary Cards (with scale feedback) ─── */}
        <View style={styles.summaryRow}>
          <FadeSlide delay={200} from="left" style={{ flex: 1 }}>
            <PressableCard style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.summaryIconBg, { backgroundColor: colors.plusBg }]}>
                <ArrowDownLeft size={22} color={colors.plus} weight="duotone" />
              </View>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Pemasukan</Text>
              <NumberTicker
                value={data?.totalPlus || 0}
                duration={700}
                formatter={(val) => formatCurrency(val)}
                style={[styles.summaryAmount, { color: colors.plus }]}
              />
            </PressableCard>
          </FadeSlide>
          <FadeSlide delay={300} from="right" style={{ flex: 1 }}>
            <PressableCard style={[styles.summaryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={[styles.summaryIconBg, { backgroundColor: colors.minusBg }]}>
                <ArrowUpRight size={22} color={colors.minus} weight="duotone" />
              </View>
              <Text style={[styles.summaryLabel, { color: colors.textSecondary }]}>Pengeluaran</Text>
              <NumberTicker
                value={data?.totalMinus || 0}
                duration={700}
                formatter={(val) => formatCurrency(val)}
                style={[styles.summaryAmount, { color: colors.minus }]}
              />
            </PressableCard>
          </FadeSlide>
        </View>

        {/* ─── Weekly Chart (with scale feedback) ─── */}
        {weeklyData.length > 0 && (
          <FadeSlide delay={400}>
            <PressableCard style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Pengeluaran 7 Hari</Text>
              <View style={styles.chartContainer}>
                {weeklyData.map((day: any, i: number) => (
                  <View key={i} style={styles.chartBarCol}>
                    <Text style={[styles.chartBarValue, { color: colors.textMuted }]}>{day.value > 0 ? (day.value / 1000).toFixed(0) + 'k' : ''}</Text>
                    <View style={[styles.chartBarTrack, { backgroundColor: colors.background }]}>
                      <View style={[styles.chartBarFill, { height: `${Math.max(day.percent, 4)}%`, backgroundColor: day.isToday ? colors.primary : colors.primaryLight, opacity: day.isToday ? 1 : isDark ? 0.2 : 0.4 }]} />
                    </View>
                    <Text style={[styles.chartBarLabel, { color: colors.textSecondary }, day.isToday && [styles.chartBarLabelToday, { color: colors.primary }]]}>{day.label}</Text>
                  </View>
                ))}
              </View>
            </PressableCard>
          </FadeSlide>
        )}

        {/* ─── Category Breakdown ─── */}
        {data?.categoryBreakdown && data.categoryBreakdown.length > 0 && (
          <FadeSlide delay={500}>
            <PressableCard style={[styles.breakdownCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Top Kategori Pengeluaran</Text>
              {data.categoryBreakdown.slice(0, 4).map((cat: any, index: number) => {
                const maxTotal = data.categoryBreakdown[0]?.total || 1;
                const barWidth = (cat.total / maxTotal) * 100;
                return (
                  <View key={cat.name + index} style={styles.breakdownItem}>
                    <View style={styles.breakdownHeader}>
                      <View style={[styles.miniIconBg, { backgroundColor: colors.background }]}>
                        {getCategoryIcon(cat.name, colors.textPrimary, 18)}
                      </View>
                      <Text style={[styles.breakdownName, { color: colors.textPrimary }]}>{cat.name}</Text>
                      <Text style={[styles.breakdownAmount, { color: colors.textSecondary }]}>{formatCurrency(cat.total)}</Text>
                    </View>
                    <View style={[styles.breakdownBarBg, { backgroundColor: colors.background }]}>
                      <View style={[styles.breakdownBarFill, { width: `${barWidth}%`, backgroundColor: colors.minus, opacity: 1 - (index * 0.15) }]} />
                    </View>
                  </View>
                );
              })}
            </PressableCard>
          </FadeSlide>
        )}

        {/* ─── Recent Transactions ─── */}
        <FadeSlide delay={600}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Terbaru</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')} style={styles.seeAllBtn}>
              <Text style={[styles.seeAllText, { color: colors.primary }]}>Semua</Text>
              <Ionicons name="chevron-forward" size={16} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </FadeSlide>

        {recentHistory.map((item: any, index: number) => (
          <FadeSlide key={item.id} delay={700 + index * 80}>
            <TransactionItem id={item.id} type={item.type} amount={item.amount} note={item.note} date={item.date} categoryName={item.category?.name} categoryIcon={item.category?.icon} />
          </FadeSlide>
        ))}

        {recentHistory.length === 0 && (
          <View style={styles.emptyContainer}>
            <FloatingMascot width={200} height={200} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>Belum Ada Transaksi</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>Mulai catat keuanganmu dengan{'\n'}menekan tombol + di bawah</Text>
          </View>
        )}
      </ScrollView>

      {/* ─── FAB with Rotation Animation ─── */}
      <TouchableOpacity
        style={[styles.fab, { backgroundColor: colors.primary, shadowColor: colors.primary }]}
        onPress={handleFabPress}
        activeOpacity={0.85}
      >
        <Animated.View style={{ transform: [{ rotate: fabRotateDeg }] }}>
          <Plus size={32} color={colors.white} weight="bold" />
        </Animated.View>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24, marginTop: 40 },
  greeting: { fontSize: 18, fontWeight: '700' },
  subGreeting: { fontSize: 12, marginTop: 2, fontWeight: '600', letterSpacing: 0.5 },
  headerBtn: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', borderWidth: 1 },
  balanceCard: { borderRadius: 28, padding: 24, height: 210, overflow: 'hidden', elevation: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8 },
  cardWatermark: { position: 'absolute', right: -20, bottom: -20 },
  balanceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  balanceBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 100 },
  balanceBadgeText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  balanceTxCount: { color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: '600' },
  balanceMain: { marginTop: 20 },
  balanceAmount: { color: '#FFFFFF', fontSize: 36, fontWeight: '800' },
  progressContainer: { marginTop: 'auto' },
  progressBarBg: { height: 8, borderRadius: 4, width: '100%', marginBottom: 12, overflow: 'hidden' },
  progressBarFill: { height: '100%', borderRadius: 4 },
  progressLabels: { flexDirection: 'row', gap: 16 },
  progressLabelItem: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  progressDot: { width: 8, height: 8, borderRadius: 4 },
  progressLabelText: { color: '#FFFFFF', fontSize: 11, fontWeight: '600', opacity: 0.9 },
  summaryRow: { flexDirection: 'row', gap: 15, marginTop: 20 },
  summaryCard: { padding: 16, borderRadius: 20, borderWidth: 1 },
  summaryIconBg: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  summaryLabel: { fontSize: 12, fontWeight: '600', marginBottom: 4 },
  summaryAmount: { fontSize: 15, fontWeight: '700' },
  chartCard: { marginTop: 20, padding: 20, borderRadius: 24, borderWidth: 1 },
  sectionTitle: { fontSize: 16, fontWeight: '700', marginBottom: 16 },
  chartContainer: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120, paddingTop: 10 },
  chartBarCol: { alignItems: 'center', flex: 1 },
  chartBarValue: { fontSize: 9, marginBottom: 6, fontWeight: '600' },
  chartBarTrack: { width: 14, height: 80, borderRadius: 7, overflow: 'hidden', justifyContent: 'flex-end' },
  chartBarFill: { width: '100%', borderRadius: 7 },
  chartBarLabel: { fontSize: 10, marginTop: 8, fontWeight: '600' },
  chartBarLabelToday: { fontWeight: '800' },
  breakdownCard: { marginTop: 20, padding: 20, borderRadius: 24, borderWidth: 1 },
  breakdownItem: { marginBottom: 16 },
  breakdownHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  miniIconBg: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  breakdownName: { flex: 1, fontSize: 14, fontWeight: '600' },
  breakdownAmount: { fontSize: 13, fontWeight: '700' },
  breakdownBarBg: { height: 6, borderRadius: 3, overflow: 'hidden', marginLeft: 42 },
  breakdownBarFill: { height: '100%', borderRadius: 3 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 24, marginBottom: 16 },
  seeAllBtn: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  seeAllText: { fontSize: 14, fontWeight: '600' },
  emptyContainer: { alignItems: 'center', justifyContent: 'center', paddingVertical: 40, opacity: 0.8 },
  emptyTitle: { fontSize: 18, fontWeight: '700', marginTop: 10 },
  emptySubtitle: { fontSize: 13, textAlign: 'center', marginTop: 8, lineHeight: 20 },
  fab: { position: 'absolute', bottom: 30, right: 30, width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', elevation: 8, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 6 },
});
