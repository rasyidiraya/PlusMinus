/**
 * app/(tabs)/index.tsx — DASHBOARD (Premium Fintech Design)
 * ──────────────────────────────────────────────────────────
 */

import React, { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  RefreshControl,
  StatusBar,
  ScrollView,
  Dimensions,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAuth } from '@/contexts/auth-context';
import { dashboardAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/constants/theme';
import { useTheme } from '@/contexts/theme-context';
import { DashboardSkeleton } from '@/components/skeleton';
import NumberTicker from '@/components/number-ticker';
import { getCategoryIcon, getCategoryColor } from '@/utils/icons';
import { FadeSlide, ScaleIn, PressableCard } from '@/components/animations';
import {
  UserCircle,
  Plus, ClockCounterClockwise, ChartPieSlice,
  TrendUp, TrendDown,
  Eye, EyeSlash,
} from 'phosphor-react-native';
import { Image } from 'expo-image';
import { LineChart } from 'react-native-gifted-charts';
import FloatingMascot from '@/components/floating-mascot';

const { width: SCREEN_W } = Dimensions.get('window');
const CONTENT_MAX_W = Math.min(SCREEN_W, 500);

export default function Dashboard() {
  const router = useRouter();
  const { user, logout } = useAuth();
  const { colors, isDark } = useTheme();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [balanceHidden, setBalanceHidden] = useState(false);

  const fetchData = useCallback(async () => {
    try {
      const res = await dashboardAPI.get();
      setData(res.data);
    } catch (error: any) {
      if (error.response?.status === 401) logout();
      else console.error('Fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useFocusEffect(useCallback(() => { fetchData(); }, [fetchData]));

  const handleRefresh = () => { setRefreshing(true); fetchData(); };

  // Derive chart data from real history (last 7 days spending)
  const lineData = React.useMemo(() => {
    const history = data?.history || [];
    const days = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const now = new Date();
    const result = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const dayStart = new Date(d.getFullYear(), d.getMonth(), d.getDate());
      const dayEnd = new Date(dayStart);
      dayEnd.setDate(dayEnd.getDate() + 1);
      const total = history
        .filter((t: any) => {
          const td = new Date(t.date);
          return td >= dayStart && td < dayEnd && t.type === 'minus';
        })
        .reduce((s: number, t: any) => s + parseFloat(String(t.amount)), 0);
      result.push({ value: total, label: days[d.getDay()] });
    }
    return result;
  }, [data?.history]);

  if (loading && !refreshing) return <DashboardSkeleton />;

  const recentHistory = (data?.history || []).slice(0, 5);
  const firstName = user?.name ? user.name.split(' ')[0] : 'User';
  const initial = user?.name ? user.name.charAt(0).toUpperCase() : 'U';

  const totalPlus = data?.totalPlus || 0;
  const totalMinus = data?.totalMinus || 0;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh}
            tintColor={colors.primary} colors={[colors.primary]} />
        }
      >
        {/* ─── Header ─── */}
        <FadeSlide delay={0}>
          <View style={styles.header}>
            <TouchableOpacity 
              onPress={() => router.push('/(tabs)/profile')}
              style={[styles.profileCircle, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}
            >
              {user?.avatar ? (
                <Image source={{ uri: user.avatar }} style={styles.avatar} />
              ) : (
                <Text style={[styles.initialText, { color: colors.primary }]}>{initial}</Text>
              )}
              <View style={[styles.onlineDot, { backgroundColor: colors.plus, borderColor: colors.background }]} />
            </TouchableOpacity>
            
            <View style={styles.headerCenter}>
              <Text style={[styles.greeting, { color: colors.textMuted }]}>Halo,</Text>
              <Text style={[styles.userName, { color: colors.textPrimary }]}>{firstName} 👋</Text>
            </View>
          </View>
        </FadeSlide>

        {/* ─── Balance Card ─── */}
        <FadeSlide delay={100}>
          <View style={[styles.balanceCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.balanceTop}>
              <Text style={[styles.balanceLabel, { color: colors.textSecondary }]}>Total Saldo</Text>
              <TouchableOpacity onPress={() => setBalanceHidden(!balanceHidden)} style={styles.eyeBtn}>
                {balanceHidden ? 
                  <EyeSlash size={18} color={colors.textMuted} /> : 
                  <Eye size={18} color={colors.textMuted} />
                }
              </TouchableOpacity>
            </View>
            <View style={styles.balanceRow}>
              <Text style={[styles.currencySign, { color: colors.textPrimary }]}>Rp</Text>
              {balanceHidden ? (
                <Text style={[styles.balanceValue, { color: colors.textPrimary }]}>••••••</Text>
              ) : (
                <NumberTicker
                  value={data?.saldo || 0}
                  duration={1000}
                  formatter={(val) => val.toLocaleString('id-ID')}
                  style={[styles.balanceValue, { color: colors.textPrimary }]}
                />
              )}
            </View>

            {/* Income / Expense Mini Cards */}
            <View style={styles.miniCardRow}>
              <View style={[styles.miniCard, { backgroundColor: colors.plusBg }]}>
                <View style={[styles.miniIconCircle, { backgroundColor: colors.plusGlow }]}>
                  <TrendUp size={14} color={colors.plus} weight="bold" />
                </View>
                <View>
                  <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>Pemasukan</Text>
                  <Text style={[styles.miniValue, { color: colors.plus }]}>
                    {balanceHidden ? '••••' : formatCurrency(totalPlus)}
                  </Text>
                </View>
              </View>
              <View style={[styles.miniCard, { backgroundColor: colors.minusBg }]}>
                <View style={[styles.miniIconCircle, { backgroundColor: colors.minusGlow }]}>
                  <TrendDown size={14} color={colors.minus} weight="bold" />
                </View>
                <View>
                  <Text style={[styles.miniLabel, { color: colors.textSecondary }]}>Pengeluaran</Text>
                  <Text style={[styles.miniValue, { color: colors.minus }]}>
                    {balanceHidden ? '••••' : formatCurrency(totalMinus)}
                  </Text>
                </View>
              </View>
            </View>
          </View>
        </FadeSlide>

        {/* ─── Quick Actions ─── */}
        <FadeSlide delay={200}>
          <View style={styles.quickActions}>
            <TouchableOpacity style={styles.qActionItem} activeOpacity={0.7}
              onPress={() => { router.push('/add-transaction'); }}>
              <View style={[styles.qActionCircle, { backgroundColor: colors.plusBg, borderColor: colors.plus + '30' }]}>
                <Plus size={20} color={colors.plus} weight="bold" />
              </View>
              <Text style={[styles.qActionText, { color: colors.textSecondary }]}>Tambah</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.qActionItem} activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/history')}>
              <View style={[styles.qActionCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <ClockCounterClockwise size={20} color={colors.primary} weight="regular" />
              </View>
              <Text style={[styles.qActionText, { color: colors.textSecondary }]}>Riwayat</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.qActionItem} activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/statistics')}>
              <View style={[styles.qActionCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <ChartPieSlice size={20} color={colors.primary} weight="regular" />
              </View>
              <Text style={[styles.qActionText, { color: colors.textSecondary }]}>Statistik</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.qActionItem} activeOpacity={0.7}
              onPress={() => router.push('/(tabs)/profile')}>
              <View style={[styles.qActionCircle, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <UserCircle size={20} color={colors.primary} weight="regular" />
              </View>
              <Text style={[styles.qActionText, { color: colors.textSecondary }]}>Profil</Text>
            </TouchableOpacity>
          </View>
        </FadeSlide>

        {/* ─── Chart ─── */}
        <FadeSlide delay={300}>
          <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.chartHeader}>
              <Text style={[styles.chartTitle, { color: colors.textPrimary }]}>Grafik Minggu Ini</Text>
              <TouchableOpacity style={[styles.chartBadge, { backgroundColor: colors.primaryGlow }]}>
                <Text style={[styles.chartBadgeText, { color: colors.primary }]}>7 hari</Text>
              </TouchableOpacity>
            </View>
            <View style={styles.chartContainer}>
              <LineChart
                areaChart
                data={lineData}
                width={CONTENT_MAX_W - 80}
                hideDataPoints
                spacing={(CONTENT_MAX_W - 80) / 7}
                color={colors.primary}
                thickness={2.5}
                startFillColor={colors.primary}
                endFillColor={colors.background}
                startOpacity={0.3}
                endOpacity={0.02}
                initialSpacing={10}
                noOfSections={0}
                hideYAxisText
                hideRules
                curved
                pointerConfig={{
                  pointerStripHeight: 120,
                  pointerStripColor: colors.primary + '30',
                  pointerStripWidth: 1.5,
                  pointerColor: colors.primary,
                  radius: 5,
                  pointerLabelComponent: (items: any) => {
                    return (
                      <View style={[styles.pointerLabel, { backgroundColor: colors.surfaceElevated, borderColor: colors.border }]}>
                        <Text style={{ color: colors.textPrimary, fontWeight: '700', fontSize: 13 }}>
                          {formatCurrency(items[0].value)}
                        </Text>
                      </View>
                    );
                  },
                }}
              />
            </View>
          </View>
        </FadeSlide>

        {/* ─── Categories ─── */}
        <FadeSlide delay={350}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Kategori Pengeluaran</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/statistics')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Lihat semua</Text>
            </TouchableOpacity>
          </View>
        </FadeSlide>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.catScroll}>
          {data?.categoryBreakdown?.map((cat: any, i: number) => {
            const catColor = getCategoryColor(cat.name, i);
            return (
              <PressableCard key={i} style={[styles.catCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                <View style={[styles.catIconWrap, { backgroundColor: catColor }]}>
                  {getCategoryIcon(cat.name, '#FFF', 18)}
                </View>
                <Text style={[styles.catCardName, { color: colors.textSecondary }]} numberOfLines={1}>{cat.name}</Text>
                <Text style={[styles.catCardAmount, { color: colors.textPrimary }]}>{formatCurrency(cat.total)}</Text>
              </PressableCard>
            );
          })}
          {(!data?.categoryBreakdown || data.categoryBreakdown.length === 0) && (
             <View style={[styles.catCard, { backgroundColor: colors.surface, borderColor: colors.border, justifyContent: 'center' }]}>
               <Text style={{ color: colors.textMuted, textAlign: 'center', fontSize: 13 }}>Belum ada data</Text>
             </View>
          )}
        </ScrollView>

        {/* ─── Recent Transactions ─── */}
        <FadeSlide delay={400}>
          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>Transaksi Terbaru</Text>
            <TouchableOpacity onPress={() => router.push('/(tabs)/history')}>
              <Text style={[styles.seeAll, { color: colors.primary }]}>Lihat semua</Text>
            </TouchableOpacity>
          </View>
        </FadeSlide>

        <View style={[styles.txCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          {recentHistory.map((item: any, i: number) => {
            const isPlus = item.type === 'plus';
            const amountColor = isPlus ? colors.plus : colors.minus;
            const catColor = getCategoryColor(item.category?.name, i);
            return (
              <View key={item.id}>
                <TouchableOpacity style={styles.txItem} activeOpacity={0.7}>
                  <View style={[styles.txIconContainer, { backgroundColor: catColor }]}>
                    {getCategoryIcon(item.category?.name, '#FFF', 20)}
                  </View>
                  <View style={styles.txMain}>
                    <Text style={[styles.txName, { color: colors.textPrimary }]} numberOfLines={1}>
                      {item.category?.name || 'Transaksi'}
                    </Text>
                    <Text style={[styles.txDate, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
                  </View>
                  <Text style={[styles.txAmount, { color: amountColor }]}>
                    {isPlus ? '+' : '-'} {formatCurrency(item.amount)}
                  </Text>
                </TouchableOpacity>
                {i < recentHistory.length - 1 && (
                  <View style={[styles.txDivider, { backgroundColor: colors.borderLight }]} />
                )}
              </View>
            );
          })}
          {recentHistory.length === 0 && (
            <View style={styles.emptyTx}>
              <Text style={[styles.emptyText, { color: colors.textMuted }]}>Belum ada transaksi</Text>
            </View>
          )}
        </View>

        <View style={{ height: 120 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, width: '100%', maxWidth: 500, alignSelf: 'center' },
  scrollContent: { paddingTop: 56, paddingHorizontal: 20 },
  
  // Header
  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24 },
  profileCircle: { 
    width: 46, height: 46, borderRadius: 16, 
    alignItems: 'center', justifyContent: 'center', 
    position: 'relative', borderWidth: 1 
  },
  avatar: { width: 46, height: 46, borderRadius: 16 },
  initialText: { fontSize: 18, fontWeight: '700' },
  onlineDot: { 
    position: 'absolute', bottom: -1, right: -1, 
    width: 12, height: 12, borderRadius: 6, borderWidth: 2 
  },
  headerCenter: { flex: 1, marginLeft: 14 },
  greeting: { fontSize: 12, fontWeight: '500' },
  userName: { fontSize: 18, fontWeight: '700', marginTop: 1 },
  headerActions: { flexDirection: 'row', gap: 10 },
  iconBtn: { 
    width: 42, height: 42, borderRadius: 14, borderWidth: 1, 
    alignItems: 'center', justifyContent: 'center', position: 'relative' 
  },
  notifDot: { /* removed — no notif feature */ },

  // Balance Card
  balanceCard: { 
    borderRadius: 24, padding: 22, borderWidth: 1, marginBottom: 22,
    shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.06, shadowRadius: 12 
  },
  balanceTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  balanceLabel: { fontSize: 13, fontWeight: '600' },
  eyeBtn: { padding: 4 },
  balanceRow: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, marginBottom: 18 },
  currencySign: { fontSize: 22, fontWeight: '600', marginBottom: 4 },
  balanceValue: { fontSize: 36, fontWeight: '800', letterSpacing: -1 },
  miniCardRow: { flexDirection: 'row', gap: 12 },
  miniCard: { 
    flex: 1, flexDirection: 'row', alignItems: 'center', gap: 10,
    paddingHorizontal: 12, paddingVertical: 12, borderRadius: 14 
  },
  miniIconCircle: { width: 32, height: 32, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  miniLabel: { fontSize: 11, fontWeight: '500' },
  miniValue: { fontSize: 13, fontWeight: '700', marginTop: 1 },

  // Quick Actions
  quickActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  qActionItem: { alignItems: 'center', gap: 8 },
  qActionCircle: { 
    width: 52, height: 52, borderRadius: 18, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center' 
  },
  qActionText: { fontSize: 11, fontWeight: '600' },

  // Chart
  chartCard: { borderRadius: 22, padding: 18, borderWidth: 1, marginBottom: 24 },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chartTitle: { fontSize: 16, fontWeight: '700' },
  chartBadge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  chartBadgeText: { fontSize: 11, fontWeight: '700' },
  chartContainer: { marginLeft: -8, height: 140 },
  pointerLabel: { padding: 8, borderRadius: 10, borderWidth: 1, minWidth: 90, alignItems: 'center', marginBottom: 10 },

  // Sections
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 },
  sectionTitle: { fontSize: 17, fontWeight: '700' },
  seeAll: { fontSize: 13, fontWeight: '600' },

  // Category Cards
  catScroll: { gap: 10, paddingRight: 20, marginBottom: 24 },
  catCard: { width: 130, padding: 14, borderRadius: 18, height: 110, justifyContent: 'space-between', borderWidth: 1 },
  catIconWrap: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  catCardName: { fontSize: 12, fontWeight: '500', marginTop: 6 },
  catCardAmount: { fontSize: 15, fontWeight: '700' },

  // Transactions
  txCard: { borderRadius: 20, borderWidth: 1, overflow: 'hidden' },
  txItem: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 16, paddingVertical: 14 },
  txIconContainer: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  txMain: { flex: 1 },
  txName: { fontSize: 14, fontWeight: '600' },
  txDate: { fontSize: 12, marginTop: 2 },
  txAmount: { fontSize: 14, fontWeight: '700' },
  txDivider: { height: 1, marginHorizontal: 16 },
  emptyTx: { padding: 30, alignItems: 'center' },
  emptyText: { fontSize: 14, fontWeight: '500' },
});
