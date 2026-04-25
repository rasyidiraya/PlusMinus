/**
 * app/(tabs)/history.tsx — Riwayat Transaksi (Profesional)
 * ──────────────────────────────────────────────────────────
 * Daftar lengkap transaksi dengan:
 *  • Search bar
 *  • Long press to delete
 *  • Pull-to-refresh
 *  • Phosphor Duotone category icons (konsisten dgn seluruh app)
 */

import React, { useCallback, useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  StatusBar,
  TextInput,
  TouchableOpacity,
  Animated,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { 
  MagnifyingGlass, 
  XCircle,
  ArrowDownLeft,
  ArrowUpRight 
} from 'phosphor-react-native';
import { dashboardAPI, transactionAPI } from '@/services/api';
import { formatCurrency, formatDate } from '@/constants/theme';
import { useCustomAlert } from '@/contexts/alert-context';
import { useTheme } from '@/contexts/theme-context';
import { getCategoryIcon } from '@/utils/icons';
import { SvgXml } from 'react-native-svg';
import { Image } from 'expo-image';
import FloatingMascot from '@/components/floating-mascot';
import { useAuth } from '@/contexts/auth-context';

// ─── Animated Wrapper: Fade + Slide ─────────────────────
function FadeSlide({ delay = 0, children, style }: any) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(25)).current;

  useEffect(() => {
    const timer = setTimeout(() => {
      Animated.parallel([
        Animated.timing(opacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.spring(translateY, { toValue: 0, friction: 8, tension: 40, useNativeDriver: true }),
      ]).start();
    }, delay);
    return () => clearTimeout(timer);
  }, []);

  return (
    <Animated.View style={[style, { opacity, transform: [{ translateY }] }]}>
      {children}
    </Animated.View>
  );
}

type Transaction = {
  id: number;
  type: 'plus' | 'minus';
  amount: string | number;
  note?: string;
  date: string;
  category?: { id: number; name: string; icon?: string };
};


export default function HistoryScreen() {
  const { colors, isDark } = useTheme();
  const { logout } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filtered, setFiltered] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const { showAlert } = useCustomAlert();

  const fetchHistory = useCallback(async () => {
    try {
      const res = await dashboardAPI.get();
      setTransactions(res.data.history || []);
      setFiltered(res.data.history || []);
    } catch (error: any) {
      if (error.response?.status === 401) {
        logout();
      } else {
        console.error('Gagal load history:', error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(useCallback(() => { fetchHistory(); }, [fetchHistory]));

  // Filter berdasarkan search text
  const handleSearch = (text: string) => {
    setSearch(text);
    if (!text.trim()) {
      setFiltered(transactions);
      return;
    }
    const lower = text.toLowerCase();
    setFiltered(
      transactions.filter(
        (t) =>
          t.note?.toLowerCase().includes(lower) ||
          t.category?.name.toLowerCase().includes(lower) ||
          formatCurrency(t.amount).toLowerCase().includes(lower)
      )
    );
  };

  // Hapus transaksi dengan konfirmasi
  const handleDelete = (id: number) => {
    showAlert({
      title: 'Hapus Transaksi',
      message: 'Yakin ingin menghapus transaksi ini?',
      type: 'danger',
      buttons: [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            try {
              await transactionAPI.delete(id);
              fetchHistory(); // Refresh data
            } catch (error) {
              showAlert({
                title: 'Error',
                message: 'Gagal menghapus transaksi.',
                type: 'danger'
              });
            }
          },
        },
      ]
    });
  };

  // Hitung total income / expense dari list yang terfilter
  const totalPlus = filtered
    .filter((t) => t.type === 'plus')
    .reduce((sum, t) => sum + parseFloat(String(t.amount)), 0);
  const totalMinus = filtered
    .filter((t) => t.type === 'minus')
    .reduce((sum, t) => sum + parseFloat(String(t.amount)), 0);

  if (loading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const renderItem = ({ item, index }: { item: Transaction, index: number }) => {
    const isPlus = item.type === 'plus';
    const color = isPlus ? colors.plus : colors.minus;
    const bgColor = isPlus ? colors.plusBg : colors.minusBg;
    const prefix = isPlus ? '+' : '-';

    return (
      <FadeSlide delay={index * 80}>
        <TouchableOpacity
          style={[styles.txCard, { backgroundColor: colors.surface, borderColor: colors.border }]}
          activeOpacity={0.7}
          onLongPress={() => handleDelete(item.id)}
          delayLongPress={500}
        >
          <View style={[styles.txIcon, { backgroundColor: bgColor }]}>
            {getCategoryIcon(item.category?.name, color, 22)}
          </View>
          <View style={styles.txInfo}>
            <Text style={[styles.txCategory, { color: colors.textPrimary }]} numberOfLines={1}>
              {item.category?.name || (isPlus ? 'Pemasukan' : 'Pengeluaran')}
            </Text>
            {item.note ? (
              <Text style={[styles.txNote, { color: colors.textSecondary }]} numberOfLines={1}>{item.note}</Text>
            ) : null}
            <Text style={[styles.txDate, { color: colors.textMuted }]}>{formatDate(item.date)}</Text>
          </View>
          <View style={styles.txRight}>
            <Text style={[styles.txAmount, { color }]}>
              {prefix} {formatCurrency(item.amount)}
            </Text>
          </View>
        </TouchableOpacity>
      </FadeSlide>
    );

  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle={isDark ? "light-content" : "dark-content"} backgroundColor={colors.background} />

      {/* Header */}
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>Riwayat</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{filtered.length} transaksi ditemukan</Text>
      </View>

      {/* Search Bar */}
      <View style={[styles.searchBar, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <MagnifyingGlass size={18} color={colors.textMuted} weight="bold" />
        <TextInput
          style={[styles.searchInput, { color: colors.textPrimary }]}
          placeholder="Cari transaksi..."
          placeholderTextColor={colors.textMuted}
          value={search}
          onChangeText={handleSearch}
        />
        {search ? (
          <TouchableOpacity onPress={() => handleSearch('')}>
            <XCircle size={18} color={colors.textMuted} weight="fill" />
          </TouchableOpacity>
        ) : null}
      </View>

      {/* Mini Summary */}
      <View style={[styles.miniSummary, { backgroundColor: colors.surface, borderColor: colors.border }]}>
        <View style={styles.miniItem}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ArrowDownLeft size={14} color={colors.plus} weight="bold" />
            <Text style={[styles.miniAmount, { color: colors.plus }]}>
              {formatCurrency(totalPlus)}
            </Text>
          </View>
          <Text style={[styles.miniLabel, { color: colors.textMuted }]}>Masuk</Text>
        </View>
        <View style={[styles.miniDivider, { backgroundColor: colors.border }]} />
        <View style={styles.miniItem}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6 }}>
            <ArrowUpRight size={14} color={colors.minus} weight="bold" />
            <Text style={[styles.miniAmount, { color: colors.minus }]}>
              {formatCurrency(totalMinus)}
            </Text>
          </View>
          <Text style={[styles.miniLabel, { color: colors.textMuted }]}>Keluar</Text>
        </View>
      </View>

      {/* Transaction List */}
      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); fetchHistory(); }}
            tintColor={colors.primary} colors={[colors.primary]}
            progressBackgroundColor={colors.surface} />
        }
        renderItem={renderItem}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <FloatingMascot width={180} height={180} />
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {search ? 'Tidak ada hasil' : 'Belum ada transaksi'}
            </Text>
          </View>
        }
      />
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
    alignItems: 'center', justifyContent: 'center',
  },

  // Header
  header: { paddingHorizontal: 20, paddingTop: 60, paddingBottom: 8 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 4 },

  // Search
  searchBar: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    marginHorizontal: 20, marginTop: 12, marginBottom: 12,
    borderRadius: 14, paddingHorizontal: 14, height: 46, borderWidth: 1,
  },
  searchInput: { flex: 1, fontSize: 14 },

  // Mini Summary
  miniSummary: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    marginHorizontal: 20, marginBottom: 12,
    borderRadius: 14, paddingVertical: 14, borderWidth: 1,
  },
  miniItem: { flex: 1, alignItems: 'center' },
  miniAmount: { fontSize: 15, fontWeight: '700' },
  miniLabel: { fontSize: 12, marginTop: 2 },
  miniDivider: { width: 1, height: 30 },

  // List
  listContent: { paddingHorizontal: 20, paddingBottom: 30 },

  // Transaction Card
  txCard: {
    flexDirection: 'row', alignItems: 'center',
    borderRadius: 14, padding: 14, marginBottom: 8, borderWidth: 1,
  },
  txIcon: {
    width: 44, height: 44, borderRadius: 13,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  txInfo: { flex: 1, marginRight: 8 },
  txCategory: { fontSize: 14, fontWeight: '600' },
  txNote: { fontSize: 12, marginTop: 2 },
  txDate: { fontSize: 11, marginTop: 3 },
  txRight: { alignItems: 'flex-end' },
  txAmount: { fontSize: 14, fontWeight: '700' },

  // Empty
  emptyContainer: { alignItems: 'center', paddingVertical: 60 },
  emptyText: { fontSize: 15, fontWeight: '600', marginTop: 12 },
});
